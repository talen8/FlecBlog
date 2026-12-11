const DB_UTC_SECOND_PATTERN = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})$/
const shanghaiFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/**
 * 把数据库存储的 UTC 时间解析为 Date。
 * SQLite datetime('now') 返回不带时区的秒级字符串，需要显式补 Z 按 UTC 解析。
 */
function parseDbUtcTime(value: string): Date | null {
  const match = DB_UTC_SECOND_PATTERN.exec(value)
  const date = new Date(match ? `${match[1]}T${match[2]}Z` : value)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * 将数据库 UTC 时间转换为 Asia/Shanghai 展示文本。
 * 空值显示占位符，无法识别的值原样返回，避免掩盖异常数据。
 */
export function formatShanghaiTime(value?: string | null): string {
  if (!value) return '—'
  const date = parseDbUtcTime(value)
  if (!date) return value
  const parts = Object.fromEntries(
    shanghaiFormatter.formatToParts(date).map((part) => [part.type, part.value])
  )
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`
}
