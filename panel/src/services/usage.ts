import type { CallType, Env, PageQuery, PageResult } from '../types'

/** 单条接口调用记录 */
interface CallLog {
  id: number
  created_at: string
  site_url: string
  version: string
  client_key: string
  call_type: CallType
}

/** 参与使用记录的接口前缀 */
const CALL_PREFIXES: Array<{ type: CallType; prefix: string }> = [
  { type: 'ai', prefix: '/api/ai' },
  { type: 'versions', prefix: '/api/versions' },
  { type: 'storage', prefix: '/api/storage' },
  { type: 'announcements', prefix: '/api/announcements' },
]

/** 新增调用记录所需的部署与接口信息 */
interface RecordCallInput {
  clientKey: string
  siteUrl: string
  version: string
  callType: CallType
}

/** 按请求路径归类调用类型，不在记录范围时返回 undefined */
export function resolveCallType(path: string): CallType | undefined {
  return CALL_PREFIXES.find(
    ({ prefix }) => path === prefix || path.startsWith(`${prefix}/`)
  )?.type
}

/** 写入一条接口调用记录 */
export async function recordCall(env: Env, input: RecordCallInput): Promise<void> {
  await env.DB.prepare(
    'INSERT INTO call_logs (client_key, site_url, version, call_type) VALUES (?, ?, ?, ?)'
  )
    .bind(input.clientKey, input.siteUrl, input.version, input.callType)
    .run()
}

/** 分页查询接口调用记录，按调用时间倒序 */
export async function listUsage(env: Env, query: PageQuery): Promise<PageResult<CallLog>> {
  const [itemsResult, totalResult] = await Promise.all([
    env.DB.prepare(
      'SELECT id, created_at, site_url, version, client_key, call_type FROM call_logs ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?'
    )
      .bind(query.limit, query.offset)
      .all<CallLog>(),
    env.DB.prepare('SELECT COUNT(*) AS total FROM call_logs').first<{ total: number }>(),
  ])

  return {
    items: itemsResult.results,
    total: totalResult?.total ?? 0,
    limit: query.limit,
    offset: query.offset,
  }
}
