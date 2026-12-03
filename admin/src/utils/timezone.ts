import { ref } from 'vue';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { getSettingGroup } from '@/api/sysconfig';

dayjs.extend(utc);
dayjs.extend(timezone);

/** 站点时区默认值 */
const DEFAULT_TIMEZONE = 'Asia/Shanghai';

/** 站点时区（响应式，变更后依赖日期格式化的视图会重新渲染） */
const siteTimezone = ref(DEFAULT_TIMEZONE);

/** 设置站点时区 */
export function setTimezone(raw: string | null | undefined) {
  siteTimezone.value = raw?.trim() || DEFAULT_TIMEZONE;
}

/** 读取当前站点时区 */
export function getTimezone(): string {
  return siteTimezone.value;
}

let pending: Promise<void> | null = null;

/**
 * 从服务端同步站点时区（全局只请求一次）
 * 供路由守卫在进入受保护页面前调用，确保页面初始化时日期计算已使用正确时区
 */
export function syncSiteTimezone(): Promise<void> {
  if (!pending) {
    pending = getSettingGroup('basic')
      .then(basic => setTimezone(basic.site_timezone))
      .catch(err => {
        console.warn('同步站点时区失败，使用默认时区', err);
      });
  }
  return pending;
}
