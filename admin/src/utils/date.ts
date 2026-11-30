import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { getTimezone } from './timezone';
import { getLanguage, t } from './i18n';

// 配置 dayjs
dayjs.locale(getLanguage().dayjsLocale);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

/** 把后台语言映射为 dayjs 的 locale 标识 */
const dayjsLocale = () => getLanguage().dayjsLocale;

/** 按后台语言返回本地化日期格式串 */
const dateFormats = () =>
  getLanguage().code === 'en'
    ? { full: 'MMMM D, YYYY', short: 'MMM D' }
    : { full: 'YYYY年M月D日', short: 'M月D日' };

// 展示格式
const BACKEND_DATE_FORMAT = 'YYYY-MM-DD HH:mm:ss';
// 后端格式
const BACKEND_DATETIME_FORMAT = 'YYYY-MM-DDTHH:mm:ssZ';

/**
 * 转为站点时区；纯日期按站点墙上日期解析，其余按 RFC3339 瞬时值换算
 * @param date 日期字符串或 Date 对象
 */
function toSiteTime(date: string | Date) {
  const tz = getTimezone();
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return dayjs.tz(date, 'YYYY-MM-DD', tz);
  }
  return dayjs(date).tz(tz);
}

/**
 * 格式化日期为完整的日期时间
 * @param date 日期字符串或 Date 对象
 * @returns 格式化后的字符串，如 "2025-10-03 13:46:59"
 */
export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return '-';
  return toSiteTime(date).format(BACKEND_DATE_FORMAT);
}

/**
 * 格式化日期为日期（不含时间）
 * @param date 日期字符串或 Date 对象
 * @returns 格式化后的字符串，如 "2025-10-03"
 */
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '-';
  return toSiteTime(date).format('YYYY-MM-DD');
}

/**
 * 解析后端 RFC3339 日期为选择器使用的 Date
 * @param dateString 后端返回的日期字符串
 * @returns Date 对象或 null
 */
export function parseBackendDate(dateString: string | null | undefined): Date | null {
  if (!dateString || !dateString.trim()) return null;
  const site = toSiteTime(dateString);
  if (!site.isValid()) return null;
  return new Date(site.format('YYYY-MM-DDTHH:mm:ss'));
}

/**
 * 将选择器的 Date 按站点时区解释，格式化为 RFC3339
 * @param date Date 对象
 * @returns 带偏移的日期字符串，如 "2025-10-03T13:46:59+08:00"
 */
export function formatForBackend(date: Date | null | undefined): string {
  if (!date) return '';
  const wall = dayjs(date).format(BACKEND_DATE_FORMAT);
  return dayjs.tz(wall, BACKEND_DATE_FORMAT, getTimezone()).format(BACKEND_DATETIME_FORMAT);
}

/**
 * 获取 N 天前的日期
 * @param days 天数
 * @returns 格式化后的日期字符串 YYYY-MM-DD
 */
export function getDaysAgo(days: number): string {
  return dayjs().tz(getTimezone()).subtract(days, 'day').format('YYYY-MM-DD');
}

/**
 * 获取 N 月前的日期
 * @param months 月数
 * @returns 格式化后的日期字符串 YYYY-MM-DD
 */
export function getMonthsAgo(months: number): string {
  return dayjs().tz(getTimezone()).subtract(months, 'month').format('YYYY-MM-DD');
}

/**
 * 获取今天的日期
 * @returns 格式化后的日期字符串 YYYY-MM-DD
 */
export function getToday(): string {
  return dayjs().tz(getTimezone()).format('YYYY-MM-DD');
}

/**
 * 生成日期序列
 * @param startDate 起始日期 YYYY-MM-DD
 * @param endDate 结束日期 YYYY-MM-DD
 * @param unit 单位 'day' | 'month'
 * @param format 格式化模板，默认 YYYY-MM-DD
 * @param minCount 最小数量
 * @returns 日期字符串数组
 */
export function generateDateSeries(
  startDate: string,
  endDate: string,
  unit: 'day' | 'month',
  format: string = 'YYYY-MM-DD',
  minCount: number = 7
): string[] {
  const dates: string[] = [];
  const tz = getTimezone();
  const start = dayjs.tz(startDate, 'YYYY-MM-DD', tz);
  const end = dayjs.tz(endDate, 'YYYY-MM-DD', tz);

  let current = start;
  const seen = new Set<string>();

  while (current.isBefore(end) || current.isSame(end, 'day') || dates.length < minCount) {
    const dateStr = current.format(format);
    if (!seen.has(dateStr)) {
      dates.push(dateStr);
      seen.add(dateStr);
    }
    current = current.add(1, unit);
  }

  return dates;
}

/**
 * 格式化为动态友好时间
 * @param date 日期字符串或 Date 对象
 * @returns 友好时间字符串：n小时前（24小时内）、n天前（3天内）、几月几日（本年）、几年几月几日（非本年）
 */
export function formatMomentTime(date: string | Date | null | undefined): string {
  if (!date) return '-';

  const now = dayjs().tz(getTimezone());
  const target = toSiteTime(date);
  if (!target.isValid()) return '-';
  const diffHours = now.diff(target, 'hour');
  const diffDays = now.diff(target, 'day');

  // 24小时内显示小时
  if (diffHours < 24) {
    if (diffHours < 1) {
      const diffMinutes = now.diff(target, 'minute');
      if (diffMinutes < 1) {
        return t('common.justNow');
      }
      return t('common.minutesAgo', { n: diffMinutes });
    }
    return t('common.hoursAgo', { n: diffHours });
  }

  // 3天内显示天数
  if (diffDays < 3) {
    return t('common.daysAgo', { n: diffDays });
  }

  const formats = dateFormats();

  // 今年的日期显示月日
  if (now.year() === target.year()) {
    return target.locale(dayjsLocale()).format(formats.short);
  }

  // 其他年份显示年月日
  return target.locale(dayjsLocale()).format(formats.full);
}
