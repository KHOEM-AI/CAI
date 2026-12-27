#!/usr/bin/env bash
# CAI: publishes the current tunnel address to the stable redirector repo (~/CAI-go) so a link sent once keeps working
F="$HOME/.cai-tunnel-url"; R="$HOME/CAI-go"; last=""
while true; do
  u=$(tr -d '[:space:]' 2>/dev/null < "$F")
  if [ -n "$u" ] && [ "$u" != "$last" ] && printf '%s' "$u" | grep -qE '^https://[a-z0-9-]+\.trycloudflare\.com$'; then
    node "$HOME/CAI/scripts/go-sign.mjs" sign "$u" > "$R/current.json.new" && mv -f "$R/current.json.new" "$R/current.json"
    if ( cd "$R" && git add current.json && git commit -qm "tunnel address" && git push -q origin main ); then last="$u"; echo "published $u"; fi
  fi
  sleep 5
done
