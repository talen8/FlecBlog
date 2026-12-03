import dayjs from 'dayjs/esm';
import utc from 'dayjs/esm/plugin/utc';
import timezone from 'dayjs/esm/plugin/timezone';
import customParseFormat from 'dayjs/esm/plugin/customParseFormat';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

/** 站点时区默认值 */
const DEFAULT_TIMEZONE = 'Asia/Shanghai';

// 站点时区是站点级常量，与语言一致由插件在渲染前设置
let currentTimezone = DEFAULT_TIMEZONE;

/** 设置站点时区 */
export function setTimezone(raw: string | null | undefined): void {
  currentTimezone = raw?.trim() || DEFAULT_TIMEZONE;
}

/** 站点时区下的当前时间 */
export function siteNow() {
  return dayjs().tz(currentTimezone);
}

/** 将接口时间转换为站点时区；纯日期按站点墙上日期解析，不做瞬时换算 */
export function toSiteTime(date: string | Date) {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return dayjs.tz(date, 'YYYY-MM-DD', currentTimezone);
  }
  return dayjs(date).tz(currentTimezone);
}
