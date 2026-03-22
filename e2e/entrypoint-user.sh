#!/usr/bin/env bash
set -euo pipefail

SERVER_URL="${RAILRIP_SERVER:-http://server:5159}"

echo "[user] Waiting for RailRip server at ${SERVER_URL}..."
until curl -sf "${SERVER_URL}/health" > /dev/null 2>&1; do
    sleep 1
done
echo "[user] Server is up. Fetching and running install script..."

curl -sf "${SERVER_URL}/install-linux.sh" | bash
