-- 站点语言配置：blog 前台文案与服务端出站文案共用
INSERT INTO settings (key, value, "group", is_public) VALUES
('site_language', 'zh', 'basic', TRUE)
ON CONFLICT ("group", key) DO NOTHING;
