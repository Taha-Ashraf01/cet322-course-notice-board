# CET322 Task 4 — Course Notice Board

A Node.js/Express notice-board application with PostgreSQL, Docker, and Docker Compose.

## Submission contents

- `app/` — application source, database schema, and application Dockerfile.
- `docker-compose.yml` — application + PostgreSQL services, health checks, network, and persistent database volume.
- `backup.ps1`, `restore.ps1`, `backup.sh`, `restore.sh` — database backup and restore helpers.
- `retaj-course-notice-board-1.0.tar` — Docker image archive (`retaj-course-notice-board:1.0`) for offline loading.
- `.env.example` — example configuration only; no real credentials should be placed in the submission.

## Option A: Run using the Docker image included in this ZIP

1. Install and start Docker Desktop.
2. Extract this ZIP file and open a terminal in the extracted project folder (the one that contains `docker-compose.yml`).
3. Load the included image archive:

   ```bash
   docker load -i retaj-course-notice-board-1.0.tar
   ```

4. Create your local environment file and set a strong password:

   ```bash
   cp .env.example .env
   # Edit .env and replace DB_PASSWORD with a strong password
   ```

5. Start the application and database without rebuilding the app image:

   ```bash
   docker compose up -d --no-build
   ```

6. Open `http://localhost:3000`.
7. Check the application endpoints:

   - `http://localhost:3000/health`
   - `http://localhost:3000/ready`

Useful checks:

```bash
docker compose ps
docker image ls retaj-course-notice-board
docker volume ls
```

To stop the services while keeping the database data, run:

```bash
docker compose down
```

Do not add `-v` unless you intentionally want to delete the persistent database volume.

## Option B: Download the published image from GitHub Container Registry

The image was published as version `1.0` to GitHub Container Registry:

- Package: https://github.com/users/retajjadell190-design/packages/container/retaj-course-notice-board
- Image: `ghcr.io/retajjadell190-design/retaj-course-notice-board:1.0`

Pull it:

```bash
docker pull ghcr.io/retajjadell190-design/retaj-course-notice-board:1.0
```

The Compose file uses the local tag `retaj-course-notice-board:1.0`. To use the pulled image with this Compose file, tag it locally and start the services:

```bash
docker tag ghcr.io/retajjadell190-design/retaj-course-notice-board:1.0 retaj-course-notice-board:1.0
docker compose up -d --no-build
```

## Option C: Build the application image from source

From this folder, run:

```bash
docker compose up --build -d
```

This builds the app image from `app/Dockerfile` and starts PostgreSQL.

## Database persistence

PostgreSQL stores its data in the named Docker volume `noticeboard_data`. The database schema in `app/db/postgres.sql` is automatically initialized when PostgreSQL creates a new, empty data volume. Existing volumes are not reinitialized automatically.

## Backup and restore

Run the backup script while the Compose database service is running. Restore replaces the current `public` schema and its data with the backup; take a fresh backup first if the current data must be retained.

PowerShell:

```powershell
.\backup.ps1
.\restore.ps1 -BackupFile .\backups\notice_board_YYYYMMDD_HHMMSS.sql
```

Linux/macOS:

```bash
chmod +x backup.sh restore.sh
./backup.sh
./restore.sh backups/notice_board_YYYYMMDD_HHMMSS.sql
```

## GitHub source repository

https://github.com/retajjadell190-design/CET322-Task4-Notice-Board

The Docker image is published separately in GitHub Packages (Container Registry); it does not need to be uploaded as a large file into the source-code repository.

## Configuration and security

`.env.example` is a template only. Copy it to `.env` and replace `DB_PASSWORD` with a strong value before starting Compose. Compose intentionally refuses to start if `DB_PASSWORD` is missing. Do not commit `.env` or real passwords.
