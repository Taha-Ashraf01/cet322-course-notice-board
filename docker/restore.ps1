param([Parameter(Mandatory=$true)][string]$BackupFile)
$ErrorActionPreference = "Stop"
$resolved = Resolve-Path -LiteralPath $BackupFile -ErrorAction Stop
if ((Get-Item -LiteralPath $resolved).Length -eq 0) { throw "Backup file is empty." }
$cid = docker compose ps -q db
if ($LASTEXITCODE -ne 0 -or -not $cid) { throw "Database container is not running." }

# Replace the current public schema first, preventing table conflicts/duplicates.
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U notice_app -d notice_board -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public AUTHORIZATION notice_app;"
if ($LASTEXITCODE -ne 0) { throw "Could not reset the database schema." }
$tmp = "/tmp/notice_board_restore_$([guid]::NewGuid().ToString('N')).sql"
try {
  docker cp $resolved "${cid}:$tmp"
  if ($LASTEXITCODE -ne 0) { throw "Could not copy backup into database container." }
  docker compose exec -T db psql -v ON_ERROR_STOP=1 -U notice_app -d notice_board -f $tmp
  if ($LASTEXITCODE -ne 0) { throw "Restore failed." }
  Write-Host "Restore completed (existing public schema replaced): $resolved" -ForegroundColor Green
} finally {
  docker compose exec -T db rm -f $tmp 2>$null | Out-Null
}
