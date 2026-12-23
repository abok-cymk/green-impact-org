CREATE TABLE posting_consents (
  user_id      TEXT PRIMARY KEY REFERENCES user(id),
  confirmed_at TEXT NOT NULL DEFAULT (datetime('now'))
);
