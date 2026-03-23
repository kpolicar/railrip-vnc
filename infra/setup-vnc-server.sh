#!/bin/bash
set -euo pipefail

log() { echo "[$(date '+%H:%M:%S')] $*"; }

if [ "$(id -u)" -ne 0 ]; then
    echo "ERROR: Run this script as root (sudo)."
    exit 1
fi

# ─── 1. Install Docker ────────────────────────────────────────────────────────
if ! command -v docker &>/dev/null; then
    log "Installing Docker..."
    curl -fsSL https://get.docker.com | sh
    log "Docker installed."
else
    log "Docker already installed: $(docker --version)"
fi

# ─── 2. Create infra/.env ─────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="${SCRIPT_DIR}/.env"

if [ ! -f "$ENV_FILE" ]; then
    log "Generating .env with random tunnel password..."
    cp "${SCRIPT_DIR}/.env.example" "$ENV_FILE"
    sed -i "s|TUNNEL_PASS=.*|TUNNEL_PASS=$(openssl rand -hex 20)|" "$ENV_FILE"
    log ".env created."
else
    log ".env already exists — skipping password generation."
fi

# ─── 3. Start containers ──────────────────────────────────────────────────────
log "Starting containers..."
cd "$SCRIPT_DIR"
docker compose up -d --build

log ""
log "=== Setup complete ==="
log "All configuration lives in Docker — the host VM needs no special users or sshd config."
log ""
log "Tunnel password is in: ${ENV_FILE}"
