const fs = require("node:fs");
const path = require("node:path");

const selectNotices = "SELECT id, title, content, created_at FROM notices";
const listNotices = `${selectNotices} ORDER BY id DESC`;
const checkNotices = `${selectNotices} LIMIT 0`;

async function createSqliteStore(dbPath) {
  const sqlite3 = require("sqlite3");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = await new Promise((resolve, reject) => {
    const connection = new sqlite3.Database(dbPath, (err) => {
      if (err) reject(err);
      else resolve(connection);
    });
  });

  function run(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  }

  await run(`
    CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  return {
    listNotices() {
      return new Promise((resolve, reject) => {
        db.all(listNotices, (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      });
    },
    addNotice(title, content) {
      return run("INSERT INTO notices (title, content) VALUES (?, ?)", [title, content]);
    },
    checkReady() {
      return run(checkNotices);
    }
  };
}

function createPostgresStore(env) {
  const { Pool } = require("pg");
  const required = ["DB_HOST", "DB_NAME", "DB_USER", "DB_PASSWORD"];
  const missing = required.filter((key) => !env[key]);
  if (missing.length) {
    throw new Error(`PostgreSQL requires: ${missing.join(", ")}`);
  }

  const port = Number(env.DB_PORT ?? 5432);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT must be a valid TCP port");
  }

  const pool = new Pool({
    host: env.DB_HOST,
    port,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    max: 5,
    connectionTimeoutMillis: 3000,
    statement_timeout: 3000,
    query_timeout: 4000
  });

  pool.on("error", (err) => console.error("Idle PostgreSQL connection failed:", err.message));

  return {
    async listNotices() {
      const { rows } = await pool.query(listNotices);
      return rows;
    },
    async addNotice(title, content) {
      const { rows } = await pool.query(
        "INSERT INTO notices (title, content) VALUES ($1, $2) RETURNING id",
        [title, content]
      );
      return rows[0].id;
    },
    checkReady() {
      return pool.query(checkNotices);
    }
  };
}

async function createNoticeStore(env) {
  switch (env.DB_ENGINE ?? "sqlite") {
    case "sqlite":
      return createSqliteStore(env.DB_PATH || path.join(__dirname, "notices.db"));
    case "postgres":
      return createPostgresStore(env);
    default:
      throw new Error("DB_ENGINE must be sqlite or postgres");
  }
}

module.exports = { createNoticeStore };
