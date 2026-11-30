CREATE TABLE IF NOT EXISTS cms_native_home_publications (
  site_slug TEXT PRIMARY KEY,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  visible INTEGER NOT NULL CHECK(visible IN (0,1)),
  published_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
