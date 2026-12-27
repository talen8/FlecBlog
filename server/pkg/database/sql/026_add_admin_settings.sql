-- 管理端品牌标识配置：标题、图标，公开可读以支持登录页生效
INSERT INTO settings (key, value, "group", is_public) VALUES
('admin_title', '', 'admin', TRUE),
('admin_favicon', '', 'admin', TRUE)
ON CONFLICT ("group", key) DO NOTHING;
