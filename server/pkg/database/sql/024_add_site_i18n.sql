-- 站点国际化配套迁移：语言/时区配置、时间列统一 timestamptz、文件用途 code 语言无关化

-- 1. 站点语言配置：blog 前台文案与服务端出站文案共用
INSERT INTO settings (key, value, "group", is_public) VALUES
('site_language', 'zh', 'basic', TRUE)
ON CONFLICT ("group", key) DO NOTHING;

-- 2. 站点时区：写入种子行、时间列统一为 timestamptz（存量按 Asia/Shanghai 解释）、删除冗余的 visits.visit_date
INSERT INTO settings (key, value, "group", is_public) VALUES
('site_timezone', 'Asia/Shanghai', 'basic', TRUE)
ON CONFLICT ("group", key) DO NOTHING;

-- 表达式索引依赖会话时区，先删后按站点时区重建
DROP INDEX IF EXISTS idx_articles_publish_year_month;
DROP INDEX IF EXISTS idx_comments_created_date;
DROP INDEX IF EXISTS idx_users_created_date;
DROP INDEX IF EXISTS idx_moments_publish_filter;

ALTER TABLE articles ALTER COLUMN publish_time TYPE timestamptz USING publish_time AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE articles ALTER COLUMN update_time TYPE timestamptz USING update_time AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE articles ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE articles ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE categories ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE categories ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE comments ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE comments ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE comments ALTER COLUMN deleted_at TYPE timestamptz USING deleted_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE feedbacks ALTER COLUMN reply_time TYPE timestamptz USING reply_time AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE feedbacks ALTER COLUMN feedback_time TYPE timestamptz USING feedback_time AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE feedbacks ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE feedbacks ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE files ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE files ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE friend_types ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE friend_types ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE friends ALTER COLUMN rss_latime TYPE timestamptz USING rss_latime AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE friends ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE friends ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE moments ALTER COLUMN publish_time TYPE timestamptz USING publish_time AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE moments ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE moments ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE notifications ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE notifications ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE rss_articles ALTER COLUMN published_at TYPE timestamptz USING published_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE rss_articles ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE rss_articles ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE settings ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE settings ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE subscribers ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE subscribers ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE tags ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE tags ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE theme_configs ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE theme_configs ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE token_blacklists ALTER COLUMN expires_at TYPE timestamptz USING expires_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE user_notifications ALTER COLUMN read_at TYPE timestamptz USING read_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE user_notifications ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE users ALTER COLUMN last_login TYPE timestamptz USING last_login AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE users ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE users ALTER COLUMN updated_at TYPE timestamptz USING updated_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE users ALTER COLUMN deleted_at TYPE timestamptz USING deleted_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE verifications ALTER COLUMN expires_at TYPE timestamptz USING expires_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE verifications ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';
ALTER TABLE visits ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'Asia/Shanghai';

-- 记账时间：新环境建表已是 timestamptz，仅存量库需要转换
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = 'schema_migrations'
                 AND column_name = 'applied_at' AND data_type = 'timestamp without time zone') THEN
        ALTER TABLE schema_migrations ALTER COLUMN applied_at TYPE timestamptz
            USING applied_at AT TIME ZONE 'Asia/Shanghai';
    END IF;
END $$;

-- 按站点时区重建表达式索引
CREATE INDEX IF NOT EXISTS idx_articles_publish_year_month
    ON articles (EXTRACT(year FROM publish_time AT TIME ZONE 'Asia/Shanghai'),
                 EXTRACT(month FROM publish_time AT TIME ZONE 'Asia/Shanghai'))
    WHERE is_publish = true;
CREATE INDEX IF NOT EXISTS idx_comments_created_date
    ON comments (date(created_at AT TIME ZONE 'Asia/Shanghai'))
    WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_users_created_date
    ON users (date(created_at AT TIME ZONE 'Asia/Shanghai'))
    WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_moments_publish_filter
    ON moments (is_publish, COALESCE(publish_time, created_at) DESC)
    WHERE is_publish = true;

-- visits.visit_date 与 created_at 重复，统计改为按 created_at 的站点时区日区间
DROP INDEX IF EXISTS idx_visits_date;
DROP INDEX IF EXISTS idx_visits_visitor_date;
DROP INDEX IF EXISTS idx_visits_article_date;
CREATE INDEX IF NOT EXISTS idx_visits_visitor_created ON visits (visitor_id, created_at);
CREATE INDEX IF NOT EXISTS idx_visits_article_created ON visits (article_id, created_at) WHERE article_id IS NOT NULL;
ALTER TABLE visits DROP COLUMN visit_date;

-- 3. 文件用途统一为语言无关 code，兼容历史中文枚举
UPDATE files
SET upload_type = CASE upload_type
        WHEN '文章封面' THEN 'article_cover'
        WHEN '文章图片' THEN 'article_image'
        WHEN '文章视频' THEN 'article_video'
        WHEN '文章音频' THEN 'article_audio'
        WHEN '文章附件' THEN 'article_attachment'
        WHEN '动态配图' THEN 'moment_image'
        WHEN '动态视频' THEN 'moment_video'
        WHEN '动态音频' THEN 'moment_audio'
        WHEN '评论贴图' THEN 'comment_image'
        WHEN '反馈投诉' THEN 'feedback'
        WHEN '友情链接A' THEN 'friend_link_a'
        WHEN '友情链接S' THEN 'friend_link_s'
        WHEN '用户头像' THEN 'user_avatar'
        WHEN '博客图标' THEN 'blog_icon'
        WHEN '网站Favicon' THEN 'blog_icon'
        WHEN '站长头像' THEN 'owner_avatar'
        WHEN '主题图片' THEN 'theme_image'
        WHEN '菜单图标' THEN 'menu_icon'
        WHEN '图片' THEN 'generic'
        WHEN 'default' THEN 'generic'
    END,
    updated_at = CURRENT_TIMESTAMP
WHERE upload_type IN (
    '文章封面', '文章图片', '文章视频', '文章音频', '文章附件',
    '动态配图', '动态视频', '动态音频',
    '评论贴图', '反馈投诉',
    '友情链接A', '友情链接S',
    '用户头像', '博客图标', '网站Favicon', '站长头像',
    '主题图片', '菜单图标',
    '图片', 'default'
);

INSERT INTO theme_configs (key, value) VALUES
('pages', '{}')
ON CONFLICT (key) DO NOTHING;