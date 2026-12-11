-- call_type 放开枚举：公告接口 /api/announcements 纳入调用统计
-- SQLite 不支持修改 CHECK 约束，重建 call_logs 并恢复索引
BEGIN;

CREATE TABLE call_logs_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_key TEXT NOT NULL,
  site_url TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '',
  call_type TEXT NOT NULL CHECK (call_type IN ('ai', 'versions', 'storage', 'announcements')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO call_logs_new (id, client_key, site_url, version, call_type, created_at)
  SELECT id, client_key, site_url, version, call_type, created_at FROM call_logs;

DROP TABLE call_logs;

ALTER TABLE call_logs_new RENAME TO call_logs;

CREATE INDEX idx_call_logs_created_at
  ON call_logs(created_at DESC, id DESC);
CREATE INDEX idx_call_logs_client_key_created_at
  ON call_logs(client_key, created_at DESC);
CREATE INDEX idx_call_logs_call_type_created_at
  ON call_logs(call_type, created_at DESC);

COMMIT;
