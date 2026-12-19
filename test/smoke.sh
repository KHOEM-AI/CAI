#!/usr/bin/env bash
fail=0
chk() { if eval "$2" >/dev/null 2>&1; then echo "  ✔ $1"; else echo "  ✘ $1"; fail=1; fi; }
chk "scan page :5180" 'curl -fs -m 3 localhost:5180/cai-scan.html | grep -q pickPlace'
chk "share health :5181" 'curl -fs -m 3 localhost:5181/health | grep -q "\"ok\":true"'
chk "geo health :5182" 'curl -fs -m 3 localhost:5182/health | grep -q "\"ok\":true"'
chk "geocode via :5180" 'curl -fs -m 15 --get --data-urlencode "q=Phsar Thmey" localhost:5180/geocode | grep -q "\"lat\""'
chk "photo-latest endpoint :5180" 'curl -fs -m 8 localhost:5180/photo-latest | grep -q "{"'
exit $fail
