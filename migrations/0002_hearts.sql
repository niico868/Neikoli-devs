-- Hearts on daily reads. One row per browser per read; `visitor` is a random id made in the
-- browser, so nothing here identifies a person. worker/hearts.ts creates it if it's missing.
CREATE TABLE IF NOT EXISTS read_hearts (
  slug       TEXT NOT NULL,
  visitor    TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (slug, visitor)
);
