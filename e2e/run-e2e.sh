#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# ─── Colors ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${YELLOW}[e2e]${NC} $*"; }
pass() { echo -e "${GREEN}[PASS]${NC} $*"; }
fail() { echo -e "${RED}[FAIL]${NC} $*"; docker compose logs 2>/dev/null; exit 1; }

cleanup() {
    log "Cleaning up..."
    docker compose down -v --remove-orphans 2>/dev/null || true
}
trap cleanup EXIT

# ─── Build and start ─────────────────────────────────────────────────────────
log "Building and starting containers..."
docker compose up -d --build 2>&1

# ─── Wait for VNC connection ─────────────────────────────────────────────────
log "Waiting for VNC connection (polling /status)..."
MAX_WAIT=180
for i in $(seq 1 $MAX_WAIT); do
    STATUS=$(curl -sf http://localhost:5159/status 2>/dev/null || echo '{}')
    if echo "$STATUS" | grep -q '"connected":true'; then
        pass "VNC connected after ~${i}s"
        break
    fi
    if [ "$i" -eq "$MAX_WAIT" ]; then
        log "Final status: $STATUS"
        fail "VNC did not connect within ${MAX_WAIT}s"
    fi
    sleep 1
done

# ─── Test 1: /status reports correct state ───────────────────────────────────
log "Test 1: Checking /status..."
STATUS=$(curl -sf http://localhost:5159/status)
echo "  $STATUS"

echo "$STATUS" | grep -q '"connected":true' || fail "Not connected"
echo "$STATUS" | grep -q '"width":1024'     || fail "Wrong framebuffer width"
echo "$STATUS" | grep -q '"height":768'     || fail "Wrong framebuffer height"
pass "Status OK — connected, 1024x768"

# ─── Test 2: Move mouse to (200, 300) ───────────────────────────────────────
log "Test 2: Moving mouse to (200, 300)..."
curl -sf -X POST http://localhost:5159/mouse/move \
    -H "Content-Type: application/json" \
    -d '{"x":200,"y":300}' > /dev/null
sleep 1

USER_CONTAINER=$(docker compose ps -q user)
MOUSE_POS=$(docker exec "$USER_CONTAINER" env DISPLAY=:99 xdotool getmouselocation --shell)
X_POS=$(echo "$MOUSE_POS" | grep '^X=' | cut -d= -f2)
Y_POS=$(echo "$MOUSE_POS" | grep '^Y=' | cut -d= -f2)

[ "$X_POS" = "200" ] && [ "$Y_POS" = "300" ] \
    || fail "Expected (200,300), got (${X_POS},${Y_POS})"
pass "Mouse at (200, 300)"

# ─── Test 3: Move mouse to (500, 400) ───────────────────────────────────────
log "Test 3: Moving mouse to (500, 400)..."
curl -sf -X POST http://localhost:5159/mouse/move \
    -H "Content-Type: application/json" \
    -d '{"x":500,"y":400}' > /dev/null
sleep 1

MOUSE_POS=$(docker exec "$USER_CONTAINER" env DISPLAY=:99 xdotool getmouselocation --shell)
X_POS=$(echo "$MOUSE_POS" | grep '^X=' | cut -d= -f2)
Y_POS=$(echo "$MOUSE_POS" | grep '^Y=' | cut -d= -f2)

[ "$X_POS" = "500" ] && [ "$Y_POS" = "400" ] \
    || fail "Expected (500,400), got (${X_POS},${Y_POS})"
pass "Mouse at (500, 400)"

# ─── Test 4: Click at (100, 100) ────────────────────────────────────────────
log "Test 4: Click at (100, 100)..."
curl -sf -X POST http://localhost:5159/mouse/click \
    -H "Content-Type: application/json" \
    -d '{"x":100,"y":100,"button":"left"}' > /dev/null
sleep 1

MOUSE_POS=$(docker exec "$USER_CONTAINER" env DISPLAY=:99 xdotool getmouselocation --shell)
X_POS=$(echo "$MOUSE_POS" | grep '^X=' | cut -d= -f2)
Y_POS=$(echo "$MOUSE_POS" | grep '^Y=' | cut -d= -f2)

[ "$X_POS" = "100" ] && [ "$Y_POS" = "100" ] \
    || fail "Expected (100,100), got (${X_POS},${Y_POS})"
pass "Click at (100, 100)"

# ─── Done ────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}All e2e tests passed!${NC}"
