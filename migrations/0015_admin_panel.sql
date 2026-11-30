-- Адмін-панель: блокування акаунтів, журнал дій власника, позначка «опрацьовано» для звернень
ALTER TABLE users ADD COLUMN blocked INTEGER DEFAULT 0;
CREATE TABLE IF NOT EXISTS admin_log (
  id TEXT PRIMARY KEY,
  admin_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  detail TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_admin_log_time ON admin_log(created_at);
CREATE TABLE IF NOT EXISTS support_done (
  message_id TEXT PRIMARY KEY,
  done_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
