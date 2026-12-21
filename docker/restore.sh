#!/bin/sh
set -eu
[ "$#" -eq 1 ] || { echo "Usage: ./restore.sh backups/backup.sql" >&2; exit 1; }
[ -s "$1" ] || { echo "Backup file not found or empty." >&2; exit 1; }

# Replace the current public schema before importing the dump. This avoids
# CREATE TABLE conflicts and duplicate records on an already-used database.
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U notice_app -d notice_board \
  -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public AUTHORIZATION notice_app;'
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U notice_app -d notice_board < "$1"
echo "Restore completed (existing public schema replaced): $1"
