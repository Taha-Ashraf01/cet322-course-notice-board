# Course Notice Board application

The Express app serves the notice form and feed on port 3000 by default. Install dependencies from this directory with `npm ci`. Start the app with `npm start`.

## Stage 1 on the VM

SQLite is the default when `DB_ENGINE` is unset. The app creates the table automatically and reuses existing notices in `notices.db`. If your VM already sets `DB_PATH`, keep that path so the app opens the same file. `PORT` retains its existing meaning for Nginx.

## PostgreSQL for Stages 2–4

Create the target database and role before starting the app. For the course deployment, the database operator can make the app role the owner of the dedicated database and apply the schema as that role using `psql` from this directory. Replace `127.0.0.1` with the database host if running the command remotely. The command prompts for the password if required by the database.

```sh
psql -X -h 127.0.0.1 -p 5432 -U notice_app -d notice_board -v ON_ERROR_STOP=1 -f db/postgres.sql
```

`db/postgres.sql` can be run again without deleting existing rows. Apply it to each fresh PostgreSQL database before traffic reaches the app. For an existing database or volume, run the same command against it. SQLite and PostgreSQL store their notices separately.

Set these environment variables on every app instance. For a local run using Node.js 22+, copy `.env.example` to `.env`, fill in the host and password, then run `node --env-file=.env server.js`.

| Variable | Value |
| --- | --- |
| `DB_ENGINE` | `postgres` |
| `DB_HOST` | Stage 2 uses the PostgreSQL service name in Compose. Stage 3 uses the PostgreSQL Service DNS name in Kubernetes. Stage 4 uses the reachable Ubuntu VM address. |
| `DB_PORT` | Defaults to `5432`. |
| `DB_NAME` | Existing database, for example `notice_board`. |
| `DB_USER` | Existing role, for example `notice_app`. |
| `DB_PASSWORD` | Inject through local environment configuration or a deployment secret. |
| `PORT` | App port, defaults to `3000`. |

Retag can build the app from this directory using `npm ci` and `npm start`. All replicas use the same PostgreSQL database. Each app process opens up to five pooled connections. Nada can use `GET /health` for liveness and `GET /ready` for readiness. Allow at least eight seconds for the readiness probe timeout. `/ready` checks that the app can query the notices table and returns HTTP 503 while the database or schema is unavailable.

## Verify the handoff

Open the browser app and post a notice, or send the following JSON to `POST /api/notices`. Expect HTTP 201 with the generated ID, title, and content.

```json
{"title":"Lab update","content":"Bring your laptop."}
```

`GET /api/notices` lists notices newest first and includes each creation time. Start a second app instance on another port with the same PostgreSQL settings. Fetch its notices and check that it returns the same ID and message. Restart an app instance and repeat the fetch to verify that the notice survives an app restart.
