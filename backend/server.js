const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./database.db");

// Create table
db.run(`
CREATE TABLE IF NOT EXISTS logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  studentId TEXT,
  location TEXT,
  items TEXT,
  totalItems INTEGER,
  totalPoints INTEGER,
  status TEXT,
  penaltyAmount INTEGER,
  date TEXT,
  time TEXT
)
`);

// Student submits log
app.post("/log", (req, res) => {
  const { studentId, location, items, totalItems, totalPoints, date, time } = req.body;

  db.run(
    `INSERT INTO logs
     (studentId, location, items, totalItems, totalPoints, status, date, time)
     VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`,
    [
      studentId,
      location,
      JSON.stringify(items),
      totalItems,
      totalPoints,
      date,
      time
    ],
    () => res.json({ success: true })
  );
});

// Admin gets all logs
app.get("/logs", (req, res) => {
  db.all("SELECT * FROM logs", [], (err, rows) => {
    res.json(rows);
  });
});

// Admin approves log
app.post("/approve/:id", (req, res) => {
  db.run(
    "UPDATE logs SET status='verified' WHERE id=?",
    [req.params.id],
    () => res.json({ success: true })
  );
});

// Admin penalizes log
app.post("/penalize/:id", (req, res) => {
  db.run(
    "UPDATE logs SET status='penalized', penaltyAmount=20 WHERE id=?",
    [req.params.id],
    () => res.json({ success: true })
  );
});

app.listen(3000, () => {
  console.log("✅ Backend running at http://localhost:3000");
});
