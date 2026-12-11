-- 接口调用记录：每次通过鉴权的统计范围内调用写一行
CREATE TABLE IF NOT EXISTS call_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_key TEXT NOT NULL,
  site_url TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '',
  call_type TEXT NOT NULL CHECK (call_type IN ('ai', 'versions', 'storage')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_call_logs_created_at
  ON call_logs(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_call_logs_client_key_created_at
  ON call_logs(client_key, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_call_logs_call_type_created_at
  ON call_logs(call_type, created_at DESC);

-- 旧聚合统计字段不再维护，也不向前迁移
ALTER TABLE registrations DROP COLUMN call_counts;
