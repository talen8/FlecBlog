-- 单 AI 配置：回填原提供商表首选项，随后移除多提供商结构
INSERT OR IGNORE INTO settings (key, value)
SELECT 'ai_base_url', base_url FROM ai_providers
ORDER BY priority_immediate ASC, priority_deferred ASC, id ASC LIMIT 1;

INSERT OR IGNORE INTO settings (key, value)
SELECT 'ai_api_key', api_key FROM ai_providers
ORDER BY priority_immediate ASC, priority_deferred ASC, id ASC LIMIT 1;

INSERT OR IGNORE INTO settings (key, value)
SELECT 'ai_model', model FROM ai_providers
ORDER BY priority_immediate ASC, priority_deferred ASC, id ASC LIMIT 1;

DROP TABLE IF EXISTS ai_providers;