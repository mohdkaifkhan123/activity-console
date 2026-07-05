const express = require("express");
const cors = require("cors");
const { WebSocketServer } = require("ws");
const http = require("http");

const app = express();
app.use(cors());
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

// ---------- deterministic seed data ----------
const TYPES = ["image", "audio", "text", "video"]; // "video" is unknown
const STATUSES = ["in_progress", "InProgress", "done", "QA", "todo", "BLOCKED"];
const NAMES = ["Asha", "Ben", "Carla", "Dan", "Eve", "Farid", "Gita", "Hiro"];
const TOTAL = 137;

function makeTask(i) {
  const id = `t${i}`;
  const title = `Task ${i}`;
  const type = TYPES[i % TYPES.length];
  const status = STATUSES[i % STATUSES.length];
  const assignee =
    i % 7 === 0
      ? null
      : { id: `u${(i % NAMES.length) + 1}`, name: NAMES[i % NAMES.length] };
  const annotationCount = i % 3 === 0 ? String(i * 2) : i * 2;
  const updatedAt =
    i % 2 === 0 ? Date.now() - i * 100000 : new Date(Date.now() - i * 100000).toISOString();
  const meta = i % 5 === 0 ? { priority: "high", note: "rush" } : {};
  return { id, title, type, status, assignee, annotationCount, updatedAt, meta };
}

const allTasks = [];
for (let i = 1; i <= TOTAL; i++) allTasks.push(makeTask(i));

// ---------- REST API ----------
app.get("/api/tasks", (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize) || 20));
  const start = (page - 1) * pageSize;
  const items = allTasks.slice(start, start + pageSize);
  res.json({ page, pageSize, total: TOTAL, items });
});

// ---------- SSE summary stream (with XSS payloads) ----------
app.get("/api/tasks/:id/summary", (req, res) => {
  const task = allTasks.find((t) => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: "not found" });

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const chunks = [
    `## Summary for ${task.title}\n\n`,
    `**Status**: ${task.status}  \n`,
    `**Type**: ${task.type}  \n`,
    `Annotations: **${task.annotationCount}**\n\n`,
    `> This task is currently being reviewed.\n\n`,
    `<img src=x onerror="alert('xss-img')"> `,
    `Some safe text after the tag.\n\n`,
    `<script>alert('xss-script')</script>\n\n`,
    `### Notes\n- Item A\n- Item B\n`,
    `\n_End of summary._`,
  ];

  let i = 0;
  const iv = setInterval(() => {
    if (i < chunks.length) {
      res.write(`data: ${JSON.stringify(chunks[i])}\n\n`);
      i++;
    } else {
      res.write("event: done\ndata: end\n\n");
      clearInterval(iv);
      res.end();
    }
  }, 150);

  req.on("close", () => clearInterval(iv));
});

// ---------- WebSocket live events ----------
const EVENT_KINDS = ["task.updated", "task.assigned", "annotation.created"];

function randomEvent() {
  const kind = EVENT_KINDS[Math.floor(Math.random() * EVENT_KINDS.length)];
  const taskIdx = Math.floor(Math.random() * TOTAL) + 1;
  const id = `t${taskIdx}`;
  if (kind === "task.updated") {
    return {
      kind,
      payload: {
        id,
        status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
        updatedAt: Date.now(),
      },
    };
  }
  if (kind === "task.assigned") {
    const nameIdx = Math.floor(Math.random() * NAMES.length);
    return {
      kind,
      payload: {
        id,
        assignee:
          Math.random() > 0.2
            ? { id: `u${nameIdx + 1}`, name: NAMES[nameIdx] }
            : null,
      },
    };
  }
  return {
    kind,
    payload: {
      taskId: id,
      by: NAMES[Math.floor(Math.random() * NAMES.length)],
      at: Date.now(),
    },
  };
}

setInterval(() => {
  const msg = JSON.stringify(randomEvent());
  wss.clients.forEach((c) => {
    if (c.readyState === 1) c.send(msg);
  });
}, 2000);

const PORT = 4000;
server.listen(PORT, () => console.log(`Mock server on http://localhost:${PORT}`));
