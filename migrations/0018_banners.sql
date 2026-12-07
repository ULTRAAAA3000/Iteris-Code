-- Банери профілю: вибраний банер, код запрошення друзів, хто запросив, і банери, видані подією або вручну
ALTER TABLE users ADD COLUMN banner_id TEXT;
ALTER TABLE users ADD COLUMN ref_code TEXT;
ALTER TABLE users ADD COLUMN invited_by TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_ref ON users(ref_code) WHERE ref_code IS NOT NULL;
CREATE TABLE IF NOT EXISTS user_banners (
  user_id TEXT NOT NULL,
  banner_id TEXT NOT NULL,
  source TEXT NOT NULL,
  granted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, banner_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
