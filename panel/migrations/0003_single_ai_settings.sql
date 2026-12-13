-- 单 AI 配置 + 调用记录 + 内置 Telegram 图床

-- 1. 单 AI 配置：回填原提供商表首选项，随后移除多提供商结构
INSERT OR IGNORE INTO settings (key, value)
SELECT 'ai_base_url', base_url FROM ai_providers
ORDER BY priority_immediate ASC, priority_deferred ASC, id ASC LIMIT 1;

INSERT OR IGNORE INTO settings (key, value)
SELECT 'ai_api_key', api_key FROM ai_providers
ORDER BY priority_immediate ASC, priority_deferred ASC, id ASC LIMIT 1;

INSERT OR IGNORE INTO settings (key, value)
SELECT 'ai_model', model FROM ai_providers
ORDER BY priority_immediate ASC, priority_deferred ASC, id ASC LIMIT 1;

INSERT OR IGNORE INTO settings (key, value) VALUES ('ai_base_url', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('ai_api_key', '');
DELETE FROM settings WHERE key = 'ai_gateway_id';
UPDATE settings SET value = '' WHERE key = 'ai_model' AND value LIKE '@cf/%';

DROP TABLE IF EXISTS ai_providers;

-- 2. 接口调用记录
CREATE TABLE IF NOT EXISTS call_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_key TEXT NOT NULL,
  site_url TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '',
  call_type TEXT NOT NULL CHECK (call_type IN ('ai', 'versions', 'storage', 'announcements')),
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

-- 3. 内置 Telegram 图床：替换托管存储设置，新增文件索引
INSERT OR IGNORE INTO settings (key, value) VALUES ('telegram_bot_token', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('telegram_chat_id', '');
DELETE FROM settings WHERE key IN ('hosted_storage_url', 'hosted_storage_token');

CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  file_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  size INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_files_created_at ON files(created_at DESC);
