#!/bin/sh
set -e

# Set tunnel user password from environment
echo "vnctunnel:${TUNNEL_PASS:-changeme}" | chpasswd

# Generate host keys if not already present (survives container restarts,
# avoids "host key changed" warnings for reconnecting users)
ssh-keygen -A -q 2>/dev/null || true

exec /usr/sbin/sshd -D -e "$@"
