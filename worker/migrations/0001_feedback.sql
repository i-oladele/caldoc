CREATE TABLE feedback (
  id INTEGER PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  kind TEXT NOT NULL,
  formula TEXT,
  rating INTEGER,
  message TEXT,
  calculator_id TEXT,
  platform TEXT NOT NULL
);
