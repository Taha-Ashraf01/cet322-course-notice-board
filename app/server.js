const express = require("express");
const path = require("path");
const { createNoticeStore } = require("./notice-store");

async function start() {
  const store = await createNoticeStore(process.env);
  const app = express();
  const port = process.env.PORT || 3000;

  app.use(express.json());
  app.use(express.static(path.join(__dirname, "public")));

  app.get("/api/notices", async (req, res) => {
    try {
      res.json(await store.listNotices());
    } catch (err) {
      console.error("Failed to fetch notices:", err.message);
      res.status(500).json({ error: "Failed to fetch notices" });
    }
  });

  app.post("/api/notices", async (req, res) => {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";

    if (!title || !content) {
      return res.status(400).json({ error: "Title and message are required" });
    }

    try {
      const id = await store.addNotice(title, content);
      res.status(201).json({ id, title, content });
    } catch (err) {
      console.error("Failed to save notice:", err.message);
      res.status(500).json({ error: "Failed to save notice" });
    }
  });

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/ready", async (req, res) => {
    try {
      await store.checkReady();
      res.json({ status: "ok" });
    } catch (err) {
      res.status(503).json({ status: "unavailable" });
    }
  });

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error("Failed to start:", err.message);
  process.exitCode = 1;
});
