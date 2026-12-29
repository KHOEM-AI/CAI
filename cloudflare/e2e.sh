#!/usr/bin/env bash
# សាក Worker ក្នុង runtime ពិតលើម៉ាស៊ីន (wrangler dev)
set -eu
cd "$(dirname "$0")"
W=${WRANGLER:-"npx --yes wrangler@4.170.0"}
H=http://127.0.0.1:8798
S=$(mktemp -d)
trap 'kill ${P:-0} 2>/dev/null || true; rm -rf "$S" worker.tmp.mjs tmp.toml .wrangler' EXIT
# Google login ក្លែងសម្រាប់ test តែប៉ុណ្ណោះ មិនដែល deploy
sed 's|makeServer({ store })|makeServer({ store, verify: async () => ({ email: "a@b.co", name: "A" }) })|' worker.mjs > worker.tmp.mjs
sed 's|main = "worker.mjs"|main = "worker.tmp.mjs"|' wrangler.toml > tmp.toml
start(){ $W dev -c tmp.toml --local --port 8798 --persist-to "$S" --var GOOGLE_CLIENT_ID:x --var IMPORT_KEY:k1 >"$S/log" 2>&1 & P=$!; for i in $(seq 60); do c=$(curl -s -m 5 -o /dev/null -w '%{http_code}' $H/health || true); [ "$c" = 200 ] && return; [ "$c" = 000 ] || { echo "✘ first request: $c"; break; }; sleep 1; done; cat "$S/log"; exit 1; }
code(){ curl -s -m 10 -o /dev/null -w '%{http_code}' "$@"; }
is(){ [ "$2" = "$3" ] && echo "✔ $1" || { echo "✘ $1: $2 ≠ $3"; exit 1; }; }
field(){ node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8"))[process.argv[1]])' "$1"; }
start
is "no token = 401" "$(code $H/requests)" 401
is "wrong import key = 404" "$(code -X POST -H 'x-import-key: no' -d '{}' $H/admin/import)" 404
is "import" "$(code -X POST -H 'x-import-key: k1' -d '{"links":{"old":{"state":"ended","ended":1}}}' $H/admin/import)" 200
is "second import refused" "$(code -X POST -H 'x-import-key: k1' -d '{}' $H/admin/import)" 409
is "replace on request" "$(code -X POST -H 'x-import-key: k1' -H 'x-import-replace: yes' -d '{"links":{"new":{"state":"ended","ended":2}}}' $H/admin/import)" 200
TOK=$(curl -s -m 10 -d '{}' -H 'Content-Type: application/json' $H/auth/google | field token)
RT=$(curl -s -m 10 -H "Authorization: Bearer $TOK" -H 'Content-Type: application/json' -d '{"label":"t","minutes":30}' $H/request | field token)
is "consent + location" "$(code -H 'Content-Type: application/json' -d '{"lat":11.5,"lon":104.9,"acc":5}' $H/rq/$RT/consent)" 200
kill $P; wait $P 2>/dev/null || true; start
curl -s -m 10 -H "Authorization: Bearer $TOK" $H/requests | grep -q '"lat":11.5' && echo "✔ data survives a restart" || { echo "✘ data lost"; exit 1; }
echo "ALL E2E OK"
