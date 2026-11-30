-- 文件用途统一为语言无关 code，兼容历史中文枚举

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
