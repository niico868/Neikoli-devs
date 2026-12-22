-- Every enquiry from the contact form (and later the Assistant) is kept here.
-- D1 is private: only the neikoli-devs Worker (binding LEADS_DB) and Nico's
-- Cloudflare dashboard can read it. Nothing on the website exposes this table.
CREATE TABLE IF NOT EXISTS leads (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  source       TEXT    NOT NULL,              -- 'contact-form' or 'assistant'
  first_name   TEXT    NOT NULL,
  email        TEXT    NOT NULL,
  company      TEXT,
  phone        TEXT,
  intents      TEXT,                          -- JSON array of the chips ticked
  message      TEXT    NOT NULL,
  status       TEXT    NOT NULL DEFAULT 'new', -- 'new', 'review' (looks like spam), 'replied', 'won', 'lost'
  notified     INTEGER NOT NULL DEFAULT 0,     -- 1 once the email to Nico went out
  notify_error TEXT,                           -- why the email to Nico failed, if it did
  ip_hash      TEXT,                           -- salted hash, used only for rate limiting
  country      TEXT,
  user_agent   TEXT
);
CREATE INDEX IF NOT EXISTS leads_created_at ON leads (created_at);
CREATE INDEX IF NOT EXISTS leads_ip_hash ON leads (ip_hash, created_at);
