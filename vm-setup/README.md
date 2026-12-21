# Stage 1: Virtual Machine Setup

This folder documents the **Stage 1** deployment of the Course Notice Board on an Ubuntu Server VM (`cloud-server-01`).

## Environment
- **OS:** Ubuntu Server (NAT network mode to keep the IP stable at `192.168.180.129`)
- **Web Server / Reverse Proxy:** Nginx
- **Application:** Node.js / Express (`Course Notice Board`)
- **Database:** PostgreSQL (`notice_board` database, `notices` table)

## Key Steps
1. Install Node.js, Nginx, and PostgreSQL on the Ubuntu VM.
2. Configure Nginx as a reverse proxy forwarding port `80` to the app on port `3000`.
3. Create the `notice_board` database and `notice_app` user, then run `db/postgres.sql` to create the `notices` table.
4. For **Stage 4 (Hybrid)** connectivity, allow port `5432` through the firewall:
   ```bash
   sudo ufw allow 5432/tcp
