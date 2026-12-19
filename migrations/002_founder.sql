-- The migration runner skips these two statements when the columns already exist.
ALTER TABLE testimonials ADD COLUMN is_founder INTEGER NOT NULL DEFAULT 0;
ALTER TABLE testimonials ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;

INSERT OR IGNORE INTO verification_sessions
  (id, ip_hash, role, answers_json, expires_at, consumed_at)
VALUES
  ('founder-ambrose-session-v1', 'seed', 'other', '[]', datetime('now'), datetime('now'));

INSERT OR IGNORE INTO testimonials
  (id, session_id, role, badge_label, verification, final_text, final_text_en,
   headline, headline_en, display_name, public_label, lang, consent_publish,
   consent_storage, status, reviewed_at, is_founder, featured)
VALUES
  ('founder-ambrose-v1', 'founder-ambrose-session-v1', 'other', 'Founder & Lead Educator',
   'unverified', 'Climate action couldn''t just be a theory—it had to be a meal.',
   'Climate action couldn''t just be a theory—it had to be a meal.',
   'A Vision Rooted in Action', 'A Vision Rooted in Action', 'Ambrose Okwach Odima',
   'Ambrose Okwach Odima', 'en', 1, 1, 'approved', datetime('now'), 1, 1);

