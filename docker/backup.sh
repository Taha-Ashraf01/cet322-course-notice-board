#!/bin/sh
set -eu
command -v docker >/dev/null 2>&1 || { echo "Docker is not installed or not in PATH." >&2; exit 1; }
docker compose ps --status running db >/dev/null
mkdir -p backups
FILE="backups/notice_board_$(date +%Y%m%d_%H%M%S).sql"
docker compose exec -T db pg_dump -U notice_app -d notice_board > "$FILE"
[ -s "$FILE" ] || { rm -f "$FILE"; echo "Backup file is empty." >&2; exit 1; }
echo "Backup created: $FILE"
