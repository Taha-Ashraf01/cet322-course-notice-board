$ErrorActionPreference = "Stop"
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw "Docker is not installed or not in PATH." }
docker compose ps --status running db | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Database container is not running. Run docker compose up -d first." }
New-Item -ItemType Directory -Force -Path backups | Out-Null
$file = Join-Path "backups" ("notice_board_{0}.sql" -f (Get-Date -Format "yyyyMMdd_HHmmss"))
$tmp = "/tmp/notice_board_backup_$([guid]::NewGuid().ToString('N')).sql"
try {
  docker compose exec -T db sh -c "pg_dump -U notice_app -d notice_board > '$tmp'"
  if ($LASTEXITCODE -ne 0) { throw "pg_dump failed." }
  $cid = docker compose ps -q db
  docker cp "${cid}:$tmp" $file
  if ($LASTEXITCODE -ne 0) { throw "Could not copy backup from container." }
  if (-not (Test-Path $file) -or (Get-Item $file).Length -eq 0) { throw "Backup is missing or empty." }
  Write-Host "Backup created: $file" -ForegroundColor Green
} finally {
  docker compose exec -T db rm -f $tmp 2>$null | Out-Null
}
