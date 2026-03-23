#!/usr/bin/env bash
set -euo pipefail

# ─── RailRip VNC Demo – Linux Install Script ────────────────────────────────
# This script is designed to be piped from curl:
#   curl -sf http://server/install-linux.sh | bash
#
# When served via GET /install-linux.sh, the server replaces __RAILRIP_SERVER__
# with its own URL. You can also set RAILRIP_SERVER as an environment variable.
# ─────────────────────────────────────────────────────────────────────────────

RAILRIP_SERVER="${RAILRIP_SERVER:-https://demo.railrip.com}"

# ─── Configuration (overridable via env) ─────────────────────────────────────
DISPLAY_NUM="${DISPLAY_NUM:-99}"
export DISPLAY=":${DISPLAY_NUM}"
VNC_PASSWORD="${VNC_PASSWORD:-k9Xm4pR7vL2q}"
TUNNEL_USER="${TUNNEL_USER:-vnctunnel}"
TUNNEL_PASS="${TUNNEL_PASS:-__TUNNEL_PASS__}"

# Parse server hostname from URL for SSH target
SERVER_HOST="$(echo "$RAILRIP_SERVER" | sed -E 's|https?://||; s|:[0-9]+$||; s|/.*||')"

# ─── Get a session + unique tunnel port from the server ──────────────────────
SESSION_ID=""
VNC_PORT=""

if [ -n "${RAILRIP_SESSION:-}" ]; then
    log "Using pre-allocated session: ${RAILRIP_SESSION}"
    STATUS_JSON="$(curl -sf "${RAILRIP_SERVER}/session/${RAILRIP_SESSION}/status" || true)"
    VNC_PORT="$(echo "$STATUS_JSON" | grep -o '"tunnelPort":[0-9]*' | cut -d':' -f2)"
    if [ -n "$VNC_PORT" ]; then
        SESSION_ID="$RAILRIP_SESSION"
        log "Session: ${SESSION_ID}, tunnel port: ${VNC_PORT}"
    else
        log "Pre-allocated session not found (server may have restarted). Requesting a new one..."
    fi
fi

if [ -z "$SESSION_ID" ]; then
    log "Requesting demo session from server..."
    SESSION_JSON="$(curl -sf "${RAILRIP_SERVER}/session")"
    if [ -z "$SESSION_JSON" ]; then
        log "ERROR: Could not reach ${RAILRIP_SERVER}/session"
        exit 1
    fi
    SESSION_ID="$(echo "$SESSION_JSON" | grep -o '"sessionId":"[^"]*"' | cut -d'"' -f4)"
    VNC_PORT="$(echo "$SESSION_JSON" | grep -o '"tunnelPort":[0-9]*' | cut -d':' -f2)"
    if [ -z "$SESSION_ID" ] || [ -z "$VNC_PORT" ]; then
        log "ERROR: Invalid session response: $SESSION_JSON"
        exit 1
    fi
    log "Session: ${SESSION_ID}, tunnel port: ${VNC_PORT}"
fi

# ─── Helpers ─────────────────────────────────────────────────────────────────
log() { echo "[railrip] $*"; }

SUDO=""
if [ "$(id -u)" -ne 0 ]; then
    SUDO="sudo"
fi

# ─── PIDs to track for cleanup ───────────────────────────────────────────────
XVFB_PID=""
X11VNC_PID=""
SSH_PID=""

cleanup() {
    log "Shutting down..."
    [ -n "$SSH_PID" ]    && kill "$SSH_PID"    2>/dev/null || true
    [ -n "$X11VNC_PID" ] && kill "$X11VNC_PID" 2>/dev/null || true
    [ -n "$XVFB_PID" ]  && kill "$XVFB_PID"   2>/dev/null || true
    wait 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# ─── 1. Install dependencies ────────────────────────────────────────────────
log "Installing dependencies..."

if command -v apt-get &>/dev/null; then
    $SUDO apt-get update -qq
    $SUDO apt-get install -y --no-install-recommends \
        xvfb x11vnc xdotool xfonts-base openssh-client sshpass curl
elif command -v dnf &>/dev/null; then
    $SUDO dnf install -y \
        xorg-x11-server-Xvfb x11vnc xdotool xorg-x11-fonts-base \
        openssh-clients sshpass curl
elif command -v pacman &>/dev/null; then
    $SUDO pacman -Sy --noconfirm \
        xorg-server-xvfb x11vnc xdotool xorg-fonts-misc \
        openssh sshpass curl
else
    log "ERROR: Unsupported package manager."
    exit 1
fi

# ─── 2. Start Xvfb ──────────────────────────────────────────────────────────
log "Starting Xvfb on display ${DISPLAY}..."
Xvfb "${DISPLAY}" -screen 0 1024x768x24 &
XVFB_PID=$!
sleep 1

if ! kill -0 "$XVFB_PID" 2>/dev/null; then
    log "ERROR: Xvfb failed to start"
    exit 1
fi

# ─── 3. Start x11vnc ────────────────────────────────────────────────────────
log "Setting up VNC password and starting x11vnc on port ${VNC_PORT}..."
mkdir -p ~/.vnc
x11vnc -storepasswd "${VNC_PASSWORD}" ~/.vnc/passwd

x11vnc -display "${DISPLAY}" -rfbauth ~/.vnc/passwd \
    -rfbport "${VNC_PORT}" -forever -shared &
X11VNC_PID=$!
sleep 1

if ! kill -0 "$X11VNC_PID" 2>/dev/null; then
    log "ERROR: x11vnc failed to start"
    exit 1
fi
log "VNC server running on port ${VNC_PORT}"

# ─── 4. Open SSH reverse tunnel ─────────────────────────────────────────────
log "Opening SSH reverse tunnel to ${SERVER_HOST}..."
sshpass -p "${TUNNEL_PASS}" \
    ssh -N -p 2222 -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
        -R "${VNC_PORT}:127.0.0.1:5900" \
        "${TUNNEL_USER}@${SERVER_HOST}" &
SSH_PID=$!
sleep 2

if ! kill -0 "$SSH_PID" 2>/dev/null; then
    log "ERROR: SSH reverse tunnel failed to start"
    exit 1
fi
log "SSH reverse tunnel established"

# ─── 5. Signal the server ───────────────────────────────────────────────────
log "Signalling RailRip server (session ${SESSION_ID})..."
MAX_RETRIES=30
for i in $(seq 1 $MAX_RETRIES); do
    if curl -sf -X POST "${RAILRIP_SERVER}/session/${SESSION_ID}/signal" -o /dev/null; then
        log "Server signalled successfully — VNC connection active!"
        break
    fi
    if [ "$i" -eq "$MAX_RETRIES" ]; then
        log "ERROR: Failed to signal server after ${MAX_RETRIES} attempts"
        exit 1
    fi
    sleep 2
done

# ─── 6. Stay alive ──────────────────────────────────────────────────────────
log "Demo active. Press Ctrl+C to stop."
trap 'curl -sf -X DELETE "${RAILRIP_SERVER}/session/${SESSION_ID}" -o /dev/null || true; cleanup' EXIT INT TERM
wait "$X11VNC_PID"
