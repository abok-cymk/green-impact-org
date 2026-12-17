PRAGMA foreign_keys = ON;

-- One row per interview attempt. Holds the raw material the moderator sees.
CREATE TABLE verification_sessions (
  id             TEXT PRIMARY KEY,                 -- uuid
  ip_hash        TEXT NOT NULL,                    -- sha256(daily salt + ip)
  role           TEXT NOT NULL CHECK (role IN
                   ('donor','volunteer','school_partner','parent','community_member','visitor','other')),
  answers_json   TEXT NOT NULL,                    -- raw Q and A, latest state
  attempts_used  INTEGER NOT NULL DEFAULT 0 CHECK (attempts_used BETWEEN 0 AND 2),
  verify_calls   INTEGER NOT NULL DEFAULT 1 CHECK (verify_calls BETWEEN 1 AND 3),  -- hard cap on LLM calls per session
  relevance      INTEGER CHECK (relevance BETWEEN 0 AND 3),
  lang           TEXT CHECK (lang IN ('en','sw','mixed')),
  badge_label    TEXT,
  ai_headline    TEXT,
  ai_draft       TEXT,
  ai_failed      INTEGER NOT NULL DEFAULT 0,       -- 1 if the fallback path was used
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at     TEXT NOT NULL,                    -- created_at + 30 min
  consumed_at    TEXT                              -- set on submit, makes the token single-use
);

CREATE INDEX idx_sessions_ip_created ON verification_sessions (ip_hash, created_at);

-- The public record.
CREATE TABLE testimonials (
  id               TEXT PRIMARY KEY,               -- uuid
  session_id       TEXT NOT NULL UNIQUE REFERENCES verification_sessions(id),
  role             TEXT NOT NULL,
  badge_label      TEXT,
  verification     TEXT NOT NULL CHECK (verification IN ('ai_verified','unverified')),
  ai_draft         TEXT,                           -- copied from the session for audit
  final_text       TEXT NOT NULL CHECK (length(final_text) BETWEEN 20 AND 500),
  headline         TEXT CHECK (length(headline) <= 80),
  final_text_en    TEXT CHECK (length(final_text_en) <= 600),   -- English copy shown publicly
  headline_en      TEXT CHECK (length(headline_en) <= 100),
  display_name     TEXT CHECK (display_name IS NULL OR length(display_name) BETWEEN 1 AND 60),
  location         TEXT CHECK (length(location) <= 60),
  is_anonymous     INTEGER NOT NULL DEFAULT 0
                     CHECK (is_anonymous IN (0,1) AND (is_anonymous = 0 OR display_name IS NULL)),
  public_label     TEXT NOT NULL,                  -- shown on the card: name and city, or a role phrase
  lang             TEXT,
  consent_publish  INTEGER NOT NULL CHECK (consent_publish = 1),
  consent_storage  INTEGER NOT NULL CHECK (consent_storage = 1),
  consent_at       TEXT NOT NULL DEFAULT (datetime('now')),
  status           TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending','approved','rejected')
                     AND (status <> 'approved' OR final_text_en IS NOT NULL)),
  reviewed_at      TEXT,
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_testimonials_status_created ON testimonials (status, created_at DESC);