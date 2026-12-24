#!/usr/bin/env bash
# cai-backup.sh · បម្រុងទុក និងស្ដារ database របស់ share server (~/.cai-share.json)
#   bash cai-backup.sh              បម្រុងទុកឥឡូវ (រក្សា ១៤ ចុងក្រោយ)
#   bash cai-backup.sh list         មើលបញ្ជី
#   bash cai-backup.sh restore FILE ស្ដារ (ត្រូវ ./ai.sh stop ជាមុន)
# ចំណាំ៖ ឯកសារនេះមានទីតាំង និង hash របស់ token → កុំដាក់ក្នុង git កុំ upload ទៅ cloud សាធារណៈ
set -euo pipefail
DB="${CAI_DB:-$HOME/.cai-share.json}"; DIR="${CAI_BACKUP_DIR:-$HOME/cai-backups}"; KEEP="${CAI_BACKUP_KEEP:-14}"
PORT="${CAI_SHARE_PORT:-5181}"; umask 077
valid() { node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$1" 2>/dev/null; }
case "${1:-backup}" in
  backup)
    [ -f "$DB" ] || { echo "✘ រកមិនឃើញ $DB"; exit 1; }
    valid "$DB" || { echo "✘ database មិនមែន JSON ត្រឹមត្រូវ · មិនបម្រុងទុក (កុំសរសេរជាន់ backup ល្អ)"; exit 1; }
    mkdir -p "$DIR"; chmod 700 "$DIR"
    f="$DIR/cai-share-$(date +%Y%m%d-%H%M%S).json"; cp "$DB" "$f"; chmod 600 "$f"
    ls -1t "$DIR"/cai-share-*.json 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -f
    echo "✔ បម្រុងទុក → $f ($(wc -c < "$f") bytes) · រក្សា $KEEP ចុងក្រោយ" ;;
  list) ls -lt "$DIR"/cai-share-*.json 2>/dev/null || echo "មិនទាន់មាន backup" ;;
  restore)
    f="${2:-}"; [ -f "$f" ] || { echo "ប្រើ៖ bash cai-backup.sh restore ~/cai-backups/cai-share-….json"; exit 1; }
    valid "$f" || { echo "✘ ឯកសារ backup មិនមែន JSON ត្រឹមត្រូវ"; exit 1; }
    if curl -fs -m 2 "http://127.0.0.1:$PORT/health" > /dev/null 2>&1; then echo "✘ share server កំពុងរត់ · រត់ ./ai.sh stop ជាមុន (បើមិនដូច្នេះវាសរសេរជាន់ការស្ដារ)"; exit 1; fi
    [ -f "$DB" ] && cp "$DB" "$DB.before-restore-$(date +%s)"
    cp "$f" "$DB"; chmod 600 "$DB"
    echo "✔ ស្ដារពី $f · បន្ទាប់៖ ./ai.sh start" ;;
  *) echo "ប្រើ៖ bash cai-backup.sh [backup|list|restore FILE]"; exit 1 ;;
esac
