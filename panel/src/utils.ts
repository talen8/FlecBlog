import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import type { Env } from './types'

export type SqlParam = string | number | null

/** 带 HTTP 状态码的业务错误，统一由 onError 输出 { error } */
export class ApiError extends Error {
  readonly status: ContentfulStatusCode

  constructor(status: ContentfulStatusCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** 全局错误出口：业务错误直接返回，未知错误只记录日志 */
export function handleError(error: unknown, c: Context) {
  if (error instanceof ApiError) {
    return c.json({ error: error.message }, error.status)
  }
  console.error(`[panel] ${c.req.method} ${c.req.path}`, error)
  return c.json({ error: '服务器内部错误' }, 500)
}

/** 安全解析 JSON，失败或为空时返回兜底值 */
export function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

/** 生成与 SQLite datetime('now') 一致的 UTC 时间字符串 */
export function nowSql(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19)
}

/** 去掉配置地址的末尾斜杠，供代理类服务统一使用 */
export function normalizeBaseUrl(value: string): string {
  return value.replace(/\/$/, '')
}

/** 站点地址必须为 HTTPS 真实域名，不接受 IP、localhost 与占位域名（任一标签包含 domain 或 example，如 yourdomain.com、example.top） */
export function isValidSiteUrl(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl)
    if (url.protocol !== 'https:') return false
    const host = url.hostname.toLowerCase()
    if (!host) return false
    if (host === 'localhost' || host.endsWith('.localhost')) return false
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return false
    if (host.startsWith('[')) return false
    return !host.split('.').some((label) => label.includes('domain') || label.includes('example'))
  } catch {
    return false
  }
}

/**
 * 通用动态 UPDATE：
 * - patch 中值为 undefined 的字段自动跳过；
 * - raw 为固定 SQL 表达式字段（如 { last_seen_at: "datetime('now')" }），
 *   与 patch 合并参与 SET，存在时保证至少更新一个字段；
 * - table / where.column 仅允许传入代码内字面量，不可拼接外部输入；
 * - 返回实际变更行数；无可更新字段时返回 0，由调用方决定是否抛 400。
 */
export async function updateRow(
  env: Env,
  table: string,
  where: { column: string; value: SqlParam },
  patch: Record<string, SqlParam | undefined>,
  raw?: Record<string, string>
): Promise<number> {
  const fields: string[] = Object.entries(raw ?? {}).map(([column, expr]) => `${column} = ${expr}`)
  const params: unknown[] = []

  for (const [column, value] of Object.entries(patch)) {
    if (value === undefined) continue
    fields.push(`${column} = ?`)
    params.push(value)
  }

  if (fields.length === 0) return 0

  params.push(where.value)
  const result = await env.DB.prepare(
    `UPDATE ${table} SET ${fields.join(', ')} WHERE ${where.column} = ?`
  ).bind(...params).run()

  return result.meta?.changes ?? 0
}
