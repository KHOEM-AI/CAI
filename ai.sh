#!/usr/bin/env bash
# CAI: ai.sh [start|run|stop|restart] = photo scan page (count objects + photo location) on :5180
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
PORT="${CAI_PORT:-5180}"
PIDF="$HOME/.cai.pid"
URL="http://127.0.0.1:$PORT/cai-scan.html"
stop_cai() { [ -f "$PIDF" ] && kill "$(cat "$PIDF")" 2>/dev/null; rm -f "$PIDF"; pkill -f "serve.py $PORT" 2>/dev/null; return 0; }
start_cai() {
  if curl -fs -m 2 "$URL" >/dev/null 2>&1; then echo "  ✔ CAI scan       :$PORT (already running)"; return 0; fi
  stop_cai
  command -v python >/dev/null || { echo "  x CAI: python not found"; return 1; }
  ( cd "$ROOT/src" && exec python "$ROOT/src/serve.py" "$PORT" >"$HOME/cai.log" 2>&1 ) &
  echo $! > "$PIDF"
  for _ in $(seq 1 15); do
    curl -fs -m 2 "$URL" >/dev/null 2>&1 && { echo "  ✔ CAI scan       :$PORT  (/cai-scan.html)"; return 0; }
    sleep 1
  done
  echo "  ✘ CAI not ready (log: ~/cai.log)"; return 1
}
SPORT="${CAI_SHARE_PORT:-5181}"; SPIDF="$HOME/.cai-share.pid"
stop_share() { [ -f "$SPIDF" ] && kill "$(cat "$SPIDF")" 2>/dev/null; rm -f "$SPIDF"; pkill -f "share-server.mjs $SPORT" 2>/dev/null; return 0; }
start_share() {
  command -v node >/dev/null || { echo "  x CAI share: node not found"; return 1; }
  if curl -fs -m 2 "http://127.0.0.1:$SPORT/health" >/dev/null 2>&1; then echo "  ✔ CAI share      :$SPORT (already running)"; return 0; fi
  stop_share
  ( cd "$ROOT/src" && exec node "$ROOT/src/share-server.mjs" "$SPORT" >"$HOME/cai-share.log" 2>&1 ) &
  echo $! > "$SPIDF"
  for _ in $(seq 1 10); do
    curl -fs -m 2 "http://127.0.0.1:$SPORT/health" >/dev/null 2>&1 && { echo "  ✔ CAI share      :$SPORT"; return 0; }
    sleep 1
  done
  echo "  ✘ CAI share not ready (log: ~/cai-share.log)"; return 1
}
GPORT="${CAI_GEO_PORT:-5182}"; GPIDF="$HOME/.cai-geo.pid"
stop_geo() { [ -f "$GPIDF" ] && kill "$(cat "$GPIDF")" 2>/dev/null; rm -f "$GPIDF"; pkill -f "geo-server.mjs $GPORT" 2>/dev/null; return 0; }
start_geo() {
  command -v node >/dev/null || { echo "  x CAI geo: node not found"; return 1; }
  if curl -fs -m 2 "http://127.0.0.1:$GPORT/health" >/dev/null 2>&1; then echo "  ✔ CAI geo        :$GPORT (already running)"; return 0; fi
  stop_geo
  ( cd "$ROOT/src" && exec node "$ROOT/src/geo-server.mjs" "$GPORT" >"$HOME/cai-geo.log" 2>&1 ) &
  echo $! > "$GPIDF"
  for _ in $(seq 1 10); do
    curl -fs -m 2 "http://127.0.0.1:$GPORT/health" >/dev/null 2>&1 && { echo "  ✔ CAI geo        :$GPORT"; return 0; }
    sleep 1
  done
  echo "  ✘ CAI geo not ready (log: ~/cai-geo.log)"; return 1
}
LPORT="${CAI_LANG_PORT:-8790}"; LPIDF="$HOME/.cai-lang.pid"; LDIR="${KHOEM_LANG_DIR:-$HOME/KHOEM_AI/KHOEM_AI/localization}"
stop_lang() { [ -f "$LPIDF" ] && kill "$(cat "$LPIDF")" 2>/dev/null; rm -f "$LPIDF"; return 0; }
start_lang() {
  command -v node >/dev/null || { echo "  x CAI lang: node not found"; return 1; }
  [ -f "$LDIR/dist/src/api/main.js" ] || { echo "  - CAI lang       :$LPORT (not installed, skipped)"; return 0; }
  if curl -fs -m 2 "http://127.0.0.1:$LPORT/health" >/dev/null 2>&1; then echo "  ✔ CAI lang       :$LPORT (already running)"; return 0; fi
  ( cd "$LDIR" && PORT="$LPORT" exec node dist/src/api/main.js >"$HOME/cai-lang.log" 2>&1 ) &
  echo $! > "$LPIDF"
  for _ in $(seq 1 10); do
    curl -fs -m 2 "http://127.0.0.1:$LPORT/health" >/dev/null 2>&1 && { echo "  ✔ CAI lang       :$LPORT"; return 0; }
    sleep 1
  done
  echo "  ✘ CAI lang not ready (log: ~/cai-lang.log)"; return 1
}
KPORT="${KI_PORT:-5001}"; KPIDF="$HOME/.cai-ki.pid"; KDIR="${KI_DIR:-$HOME/KI}"
stop_ki() { [ -f "$KPIDF" ] && kill "$(cat "$KPIDF")" 2>/dev/null; rm -f "$KPIDF"; return 0; }
start_ki() {
  command -v node >/dev/null || { echo "  x KI: node not found"; return 1; }
  [ -f "$KDIR/src/server.mjs" ] || { echo "  - KI             :$KPORT (not installed, skipped)"; return 0; }
  if curl -fs -m 2 "http://127.0.0.1:$KPORT/api/healthz" >/dev/null 2>&1; then echo "  ✔ KI             :$KPORT (already running)"; return 0; fi
  ( cd "$KDIR" && exec node src/server.mjs >"$HOME/ki-start.log" 2>&1 ) &
  echo $! > "$KPIDF"
  for _ in $(seq 1 10); do
    curl -fs -m 2 "http://127.0.0.1:$KPORT/api/healthz" >/dev/null 2>&1 && { echo "  ✔ KI             :$KPORT"; return 0; }
    sleep 1
  done
  echo "  ✘ KI not ready (log: ~/ki-start.log)"; return 1
}
TLOG="$HOME/cai-tunnel.log"; TFILE="$HOME/.cai-tunnel-url"
stop_tunnel() { pkill -f "cloudflared tunnel --url http://127.0.0.1:$SPORT" 2>/dev/null; pkill -f go-sync.sh 2>/dev/null; rm -f "$TFILE"; return 0; }
start_tunnel_bg() {
  command -v cloudflared >/dev/null || { echo "  - tunnel         (cloudflared not installed, skipped)"; return 0; }
  if pgrep -f "cloudflared tunnel --url http://127.0.0.1:$SPORT" >/dev/null; then echo "  ✔ tunnel         (already running)"; return 0; fi
  rm -f "$TFILE"
  nohup bash "$ROOT/ai.sh" tunnel >"$TLOG" 2>&1 &
  for _ in $(seq 1 25); do
    [ -s "$TFILE" ] && { echo "  ✔ tunnel         $(cat "$TFILE")"; return 0; }
    sleep 1
  done
  echo "  ✘ tunnel not ready (log: ~/cai-tunnel.log)"; return 1
}
case "${1:-run}" in
  start)   start_cai; start_share; start_geo; start_lang; start_ki; start_tunnel_bg ;;
  stop)    stop_cai; stop_share; stop_geo; stop_lang; stop_ki; echo "CAI stopped"; stop_tunnel ;;
  restart) stop_tunnel; stop_cai; stop_share; stop_geo; stop_lang; stop_ki; start_cai; start_share; start_geo; start_lang; start_ki; start_tunnel_bg ;;
  run)     start_cai && { start_share; start_geo; start_lang; start_ki; trap 'stop_cai; stop_share; stop_geo; stop_lang; stop_ki; exit' INT TERM; wait "$(cat "$PIDF")"; } ;;
  sync)    D="${CAI_UI_DIR:-$HOME/ai-project/AI/public/cai}"; mkdir -p "$D" && rm -f "$D/index.html" && cp "$ROOT/src/cai-scan.html" "$D/" && echo "  ✔ synced → $D" ;;
  tunnel)  command -v cloudflared >/dev/null || { echo "pkg install cloudflared"; exit 1; }; start_share; echo "  → add the https://….trycloudflare.com address to Google Authorized origins, then open it on the other phone"; TF="$HOME/.cai-tunnel-url"; rm -f "$TF"; trap 'rm -f "$TF"' EXIT INT TERM
           { pkill -f go-sync.sh 2>/dev/null; nohup bash "$ROOT/scripts/go-sync.sh" >"$HOME/go-sync.log" 2>&1 & }; cloudflared tunnel --url "http://127.0.0.1:$SPORT" 2>&1 | while IFS= read -r l; do printf '%s\n' "$l"; u=$(printf '%s' "$l" | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | head -1); [ -n "$u" ] && [ "$u" != "https://api.trycloudflare.com" ] && printf '%s\n' "$u" > "$TF"; done ;;
  tunnel-ki) command -v cloudflared >/dev/null || { echo "pkg install cloudflared"; exit 1; }; start_cai; start_ki; echo "  → once a URL appears, open the app, go to Settings, paste <URL>/ki/api into \"KI server URL\", tap OK"; TF="$HOME/.cai-tunnel-ki-url"; rm -f "$TF"; trap 'rm -f "$TF"' EXIT INT TERM
           cloudflared tunnel --url "http://127.0.0.1:$PORT" 2>&1 | while IFS= read -r l; do printf '%s\n' "$l"; u=$(printf '%s' "$l" | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | head -1); [ -n "$u" ] && [ "$u" != "https://api.trycloudflare.com" ] && printf '%s\n' "$u" > "$TF"; done ;;
  *) echo "usage: $0 [start|run|stop|restart|sync|tunnel|tunnel-ki]"; exit 1 ;;
esac
