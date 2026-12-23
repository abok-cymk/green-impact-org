CREATE TABLE posts (
  id         TEXT PRIMARY KEY,
  author_id  TEXT NOT NULL REFERENCES user(id),
  title      TEXT NOT NULL CHECK (length(title) BETWEEN 5 AND 120),
  body_md    TEXT NOT NULL CHECK (length(body_md) BETWEEN 20 AND 8000),
  status     TEXT NOT NULL DEFAULT 'held'
             CHECK (status IN ('held','published','rejected','removed')),
  revision   INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_posts_status ON posts (status, created_at DESC);

CREATE TABLE moderation_events (
  id         INTEGER PRIMARY KEY,
  post_id    TEXT NOT NULL REFERENCES posts(id),
  revision   INTEGER NOT NULL,
  actor      TEXT NOT NULL,   -- 'ai', 'rules' or a user id
  action     TEXT NOT NULL,
  reason     TEXT NOT NULL,
  model      TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE reports (
  post_id     TEXT NOT NULL REFERENCES posts(id),
  reporter_id TEXT NOT NULL REFERENCES user(id),
  reason      TEXT NOT NULL,
  PRIMARY KEY (post_id, reporter_id)
);