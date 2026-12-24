-- 移除异常友链通知类型：清理历史通知及其用户关联
-- 该通知类型不再产生，存量记录一并清除
DELETE FROM user_notifications
WHERE notification_id IN (
    SELECT id FROM notifications WHERE type = 'friend_abnormal'
);

DELETE FROM notifications WHERE type = 'friend_abnormal';
