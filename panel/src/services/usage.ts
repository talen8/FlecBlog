import type { Env, PageQuery, PageResult } from '../types/common'
import type { Registration } from '../types/registrations'
import type { CallLog, CallType, UsageFilter } from '../types/usage'
import { buildActivityUpdate } from './registrations'
import { paginate, siteDisplaySql } from '../utils'

/** 调用前缀 */
const CALL_PREFIXES: Array<{ type: CallType; prefix: string }> = [
  { type: 'ai', prefix: '/api/ai' },
  { type: 'versions', prefix: '/api/versions' },
  { type: 'storage', prefix: '/api/storage' },
  { type: 'announcements', prefix: '/api/announcements' },
]

/** 路径归类为调用类型 */
function resolveCallType(path: string): CallType | undefined {
  return CALL_PREFIXES.find(
    ({ prefix }) => path === prefix || path.startsWith(`${prefix}/`)
  )?.type
}

/** 写入调用记录 */
export async function recordClientCall(
  env: Env,
  reg: Registration,
  siteUrl: string,
  path: string
): Promise<void> {
  const statements = [buildActivityUpdate(env, reg, siteUrl)]

  const callType = resolveCallType(path)
  if (callType) {
    statements.push(
      env.DB.prepare(
        'INSERT INTO call_logs (client_key, site_url, version, call_type) VALUES (?, ?, ?, ?)'
      ).bind(reg.client_key, siteUrl, reg.version, callType)
    )
  }

  await env.DB.batch(statements)
}

/** 调用记录列表 */
export async function listUsage(
  env: Env,
  query: PageQuery,
  filter: UsageFilter = {}
): Promise<PageResult<CallLog>> {
  const conditions: string[] = []
  const binds: string[] = []
  const siteSql = siteDisplaySql('r')
  const fromSql = 'FROM call_logs c LEFT JOIN registrations r ON r.client_key = c.client_key'
  if (filter.site) {
    conditions.push(`${siteSql} LIKE ?`)
    binds.push(`%${filter.site}%`)
  }
  if (filter.call_type) {
    conditions.push('c.call_type = ?')
    binds.push(filter.call_type)
  }
  if (filter.client_key) {
    conditions.push('c.client_key = ?')
    binds.push(filter.client_key)
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  return paginate<CallLog>(
    env,
    `SELECT c.id, c.created_at, ${siteSql} AS site_url, c.version, c.client_key, c.call_type
     ${fromSql} ${where} ORDER BY c.created_at DESC, c.id DESC LIMIT ? OFFSET ?`,
    `SELECT COUNT(*) AS total ${fromSql} ${where}`,
    query,
    binds
  )
}
