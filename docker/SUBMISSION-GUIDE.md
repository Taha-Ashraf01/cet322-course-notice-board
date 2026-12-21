# Project Submission Guide

This package contains the Course Notice Board project files, the Docker image archive (TAR), and the database run, backup, and restore scripts.

## Run the project from the Docker image included in the ZIP

1. Extract the ZIP file.
2. Open CMD or PowerShell inside the extracted project folder (the one that contains `docker-compose.yml`).
3. Make sure Docker Desktop is running.
4. Copy `.env.example` to `.env`, then change `DB_PASSWORD` to a strong password.
5. Run:

```bash
docker load -i retaj-course-notice-board-1.0.tar
docker compose up -d --no-build
```

6. Open the browser at: http://localhost:3000
7. To check the status, open:
   - http://localhost:3000/health
   - http://localhost:3000/ready

## Published project links

- GitHub Repository: https://github.com/retajjadell190-design/CET322-Task4-Notice-Board
- GitHub Container Registry Package: https://github.com/users/retajjadell190-design/packages/container/retaj-course-notice-board
- Docker image: `ghcr.io/retajjadell190-design/retaj-course-notice-board:1.0`

You can download the image from the internet with:

```bash
docker pull ghcr.io/retajjadell190-design/retaj-course-notice-board:1.0
```

If you pulled the image from GHCR instead of loading the TAR file, run the following command to tag it with the name used by the Compose file:

```bash
docker tag ghcr.io/retajjadell190-design/retaj-course-notice-board:1.0 retaj-course-notice-board:1.0
docker compose up -d --no-build
```

## Notes

- Do not upload the `.env` file containing a real password to GitHub.
- The TAR file is included in the ZIP so the instructor can load the image locally without it being uploaded to the code repository.
- To stop the services while keeping the database data, use `docker compose down` without `-v`.

Note: the restore script replaces the contents of the current `public` schema with the backup. Take a fresh backup first if you want to keep the current data.
