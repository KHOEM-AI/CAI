#!/data/data/com.termux/files/usr/bin/bash
# start KHOEM_AI language/dictionary service on :8790 in background
D=~/KHOEM_AI/KHOEM_AI/localization
if curl -s -m 2 localhost:8790/health >/dev/null; then echo "lang :8790 រត់រួចហើយ"; exit 0; fi
cd "$D" && PORT=8790 setsid nohup node dist/src/api/main.js > ~/khoem-api.log 2>&1 < /dev/null &
for i in 1 2 3 4 5 6; do sleep 1; curl -s -m 2 localhost:8790/health >/dev/null && { echo "✔ lang :8790"; exit 0; }; done
echo "✘ lang :8790 មិនចាប់ផ្តើម (មើល ~/khoem-api.log)"; exit 1
