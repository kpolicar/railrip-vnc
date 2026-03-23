#!/bin/sh
set -e

# Set tunnel user password from environment
echo "vnctunnel:${TUNNEL_PASS:-changeme}" | chpasswd

# Generate host keys into the persistent volume — only if they don't already
# exist so keys survive container restarts and users don't get HOST KEY CHANGED warnings.
mkdir -p /var/ssh-keys
[ -f /var/ssh-keys/ssh_host_ed25519_key ] || ssh-keygen -q -N "" -t ed25519  -f /var/ssh-keys/ssh_host_ed25519_key
[ -f /var/ssh-keys/ssh_host_ecdsa_key   ] || ssh-keygen -q -N "" -t ecdsa    -f /var/ssh-keys/ssh_host_ecdsa_key
[ -f /var/ssh-keys/ssh_host_rsa_key     ] || ssh-keygen -q -N "" -t rsa -b 4096 -f /var/ssh-keys/ssh_host_rsa_key

exec /usr/sbin/sshd -D -e "$@"
