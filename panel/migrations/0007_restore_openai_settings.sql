-- 回退到 OpenAI 兼容代理：移除网关配置，恢复上游地址与密钥
INSERT OR IGNORE INTO settings (key, value) VALUES ('ai_base_url', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('ai_api_key', '');
DELETE FROM settings WHERE key = 'ai_gateway_id';
UPDATE settings SET value = '' WHERE key = 'ai_model' AND value LIKE '@cf/%';