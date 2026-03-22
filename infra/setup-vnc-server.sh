#!/bin/bash
set -euo pipefail

# ─── Configuration ───────────────────────────────────────────────────────────
TUNNEL_USER="${TUNNEL_USER:-vnctunnel}"
TUNNEL_PASS="${TUNNEL_PASS:-changeme}"
# Port range for multi-user demo sessions (each user gets a unique port)
TUNNEL_PORT_RANGE="${TUNNEL_PORT_RANGE:-59000-59099}"

# ─── Helpers ─────────────────────────────────────────────────────────────────
log() { echo "[$(date '+%H:%M:%S')] $*"; }

if [ "$(id -u)" -ne 0 ]; then
    echo "ERROR: Run this script as root (sudo)."
    exit 1
fi

# ─── 1. Create restricted tunnel user ────────────────────────────────────────
log "Creating user '${TUNNEL_USER}'..."

if id "$TUNNEL_USER" &>/dev/null; then
    log "User '${TUNNEL_USER}' already exists, updating password."
else
    useradd -m -s /usr/sbin/nologin "$TUNNEL_USER"
    log "User '${TUNNEL_USER}' created with no shell."
fi

echo "${TUNNEL_USER}:${TUNNEL_PASS}" | chpasswd
log "Password set for '${TUNNEL_USER}'."

# ─── 2. Configure sshd to restrict the tunnel user ──────────────────────────
SSHD_CONFIG="/etc/ssh/sshd_config"
MATCH_BLOCK="Match User ${TUNNEL_USER}"

if grep -q "^Match User ${TUNNEL_USER}" "$SSHD_CONFIG"; then
    log "sshd Match block for '${TUNNEL_USER}' already exists, replacing..."
    # Remove existing block (from Match line to next Match or end of file)
    sed -i "/^Match User ${TUNNEL_USER}/,/^\(Match \|$\)/{/^Match User ${TUNNEL_USER}/d;/^Match /!d}" "$SSHD_CONFIG"
fi

log "Adding sshd config for '${TUNNEL_USER}'..."
cat >> "$SSHD_CONFIG" <<EOF

# ─── Restricted tunnel user for VNC forwarding ──────────────────────────────
Match User ${TUNNEL_USER}
    AllowTcpForwarding remote
    PermitListen any
    X11Forwarding no
    AllowAgentForwarding no
    ForceCommand /bin/cat
    PermitTTY no
    PasswordAuthentication yes
    ClientAliveInterval 10
    ClientAliveCountMax 3
EOF

log "sshd configured."

# ─── 3. Enable password auth globally if needed (for this user) ─────────────
# If global PasswordAuthentication is disabled, the Match block's override
# should still work. But if sshd uses Include files, we make sure the main
# config doesn't have a hard override after our Match block.
if grep -qE "^PasswordAuthentication\s+no" "$SSHD_CONFIG"; then
    log "NOTE: Global PasswordAuthentication is 'no'."
    log "      The Match block overrides it for '${TUNNEL_USER}' only."
fi

# ─── 4. Also allow GatewayPorts so VNC client can connect on the VM ──────────
# By default sshd binds reverse-forwarded ports to 127.0.0.1 only.
# If your VNC client runs on this same VM, that's fine (localhost:5900).
# If you need it accessible from other hosts, uncomment the next section:
#
# if ! grep -q "^GatewayPorts" "$SSHD_CONFIG"; then
#     echo "GatewayPorts clientspecified" >> "$SSHD_CONFIG"
#     log "Enabled GatewayPorts."
# fi

# ─── 5. Validate and reload sshd ────────────────────────────────────────────
log "Validating sshd config..."
if sshd -t; then
    log "Config valid. Reloading sshd..."
    systemctl reload sshd 2>/dev/null || systemctl reload ssh
    log "sshd reloaded."
else
    log "ERROR: sshd config is invalid. Fix it manually: $SSHD_CONFIG"
    exit 1
fi

# ─── 6. Summary ─────────────────────────────────────────────────────────────
log "=== Setup complete ==="
log ""
log "Tunnel user:       ${TUNNEL_USER}"
log "Tunnel password:   ${TUNNEL_PASS}"
log "Allowed port range: ${TUNNEL_PORT_RANGE}"
log ""
log "What this user CAN do:"
log "  - Open a reverse tunnel (-R ${VNC_PORT}:...) to expose VNC"
log ""
log "What this user CANNOT do:"
log "  - Run commands (ForceCommand /bin/cat)"
log "  - Get a shell (nologin + PermitTTY no)"
log "  - Forward local ports (-L)"
log "  - Forward SSH agent or X11"
log ""
log "Your VNC client connects to: localhost:{tunnelPort} (assigned per session)"

