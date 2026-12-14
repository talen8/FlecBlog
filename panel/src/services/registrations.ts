import type { Env, PageQuery, PageResult } from '../types/common'
import type {
  PatchRegistrationRequest,
  Registration,
  RegistrationFilter,
  RegistrationResponse,
  RegisterRequest,
  SiteUrlHistoryEntry,
} from '../types/registrations'
import { ApiError, paginate } from '../utils'

/** 解析站点历史 */
function parseHistory(raw: string | null | undefined): SiteUrlHistoryEntry[] {
  if (!raw) return []
  try {
    return JSON.parse(raw) as SiteUrlHistoryEntry[]
  } catch {
    return []
  }
}

/** 当前 UTC 时间 */
function nowSql(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19)
}

/** 校验站点地址 */
function isValidSiteUrl(rawUrl: string): boolean {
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

/** 转换为输出结构 */
function toRegistrationResponse(row: Registration): RegistrationResponse {
  return { ...row, site_url_history: parseHistory(row.site_url_history) }
}

/** 更新站点历史 */
export function appendSiteUrlHistory(reg: Registration, nextUrl: string, now: string): string {
  const history = parseHistory(reg.site_url_history)

  if (reg.site_url) {
    const oldEntry = history.find((entry) => entry.url === reg.site_url)
    if (oldEntry) oldEntry.last_seen = now
    else history.push({ url: reg.site_url, first_seen: reg.last_seen_at || now, last_seen: now })
  }

  const newEntry = history.find((entry) => entry.url === nextUrl)
  if (newEntry) newEntry.last_seen = now
  else history.push({ url: nextUrl, first_seen: now, last_seen: now })

  return JSON.stringify(history)
}

/** 校验官方密钥 */
function assertApiKey(env: Env, apiKey?: string) {
  if (!env.PANEL_API_KEY || apiKey !== env.PANEL_API_KEY) {
    throw new ApiError(401, 'Unauthorized')
  }
}

/** 按 client_key 查询 */
export async function findByClientKey(env: Env, clientKey: string): Promise<Registration | null> {
  return env.DB.prepare('SELECT * FROM registrations WHERE client_key = ?')
    .bind(clientKey)
    .first<Registration>()
}

/** 按 ID 查询 */
export async function findById(env: Env, id: string): Promise<RegistrationResponse | null> {
  const row = await env.DB.prepare('SELECT * FROM registrations WHERE id = ?')
    .bind(id)
    .first<Registration>()
  return row ? toRegistrationResponse(row) : null
}

/** 部署列表，支持按版本、首次上线、最后活跃排序 */
export async function listRegistrations(
  env: Env,
  query: PageQuery,
  filter: RegistrationFilter = {}
): Promise<PageResult<RegistrationResponse>> {
  const sortable = new Set(['first_seen_at', 'last_seen_at'])
  const sortBy = query.sortBy && sortable.has(query.sortBy) ? query.sortBy : 'last_seen_at'
  const sortOrder = query.sortOrder === 'asc' ? 'ASC' : 'DESC'

  const conditions: string[] = []
  const binds: string[] = []
  if (filter.version) {
    conditions.push('version = ?')
    binds.push(filter.version)
  }
  if (filter.banned === '0' || filter.banned === '1') {
    conditions.push('banned = ?')
    binds.push(filter.banned)
  }
  if (filter.site) {
    conditions.push('site_url LIKE ?')
    binds.push(`%${filter.site}%`)
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const result = await paginate<Registration>(
    env,
    `SELECT * FROM registrations ${where} ORDER BY ${sortBy} ${sortOrder} LIMIT ? OFFSET ?`,
    `SELECT COUNT(*) AS total FROM registrations ${where}`,
    query,
    binds
  )
  return { ...result, items: result.items.map(toRegistrationResponse) }
}

/** 注册或心跳 */
export async function registerOrHeartbeat(env: Env, input: RegisterRequest) {
  const { client_key, api_key, site_url, version } = input

  if (!site_url) throw new ApiError(400, 'site_url is required')
  if (!isValidSiteUrl(site_url)) {
    throw new ApiError(400, '站点地址必须为 HTTPS 协议的真实域名，不支持 IP 地址、localhost 或文档示例占位域名')
  }

  // 已注册部署的心跳
  if (client_key) {
    const existing = await findByClientKey(env, client_key)
    if (!existing) throw new ApiError(401, 'client_key not found')
    assertApiKey(env, api_key)
    await touchClientActivity(env, existing, site_url, version)
    return { status: 'ok' }
  }

  if (api_key) assertApiKey(env, api_key)
  else throw new ApiError(400, 'api_key or client_key is required')

  // 同站点重新注册
  const sameSite = await env.DB.prepare('SELECT * FROM registrations WHERE site_url = ?')
    .bind(site_url)
    .first<Registration>()
  if (sameSite) {
    await env.DB.prepare(
      "UPDATE registrations SET version = ?, last_seen_at = datetime('now') WHERE id = ?"
    ).bind(version || '', sameSite.id).run()
    return { client_key: sameSite.client_key }
  }

  // 历史域名回迁
  const historyMatch = await env.DB.prepare(
    'SELECT * FROM registrations WHERE site_url_history LIKE ? ORDER BY last_seen_at DESC LIMIT 1'
  ).bind(`%"url":"${site_url}"%`).first<Registration>()
  if (historyMatch) {
    await env.DB.prepare(
      "UPDATE registrations SET site_url = ?, site_url_history = ?, version = ?, last_seen_at = datetime('now') WHERE id = ?"
    ).bind(
      site_url,
      appendSiteUrlHistory(historyMatch, site_url, nowSql()),
      version || '',
      historyMatch.id
    ).run()
    return { client_key: historyMatch.client_key }
  }

  // 首次注册
  const clientKey = `panel_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`
  await env.DB.prepare(
    'INSERT INTO registrations (client_key, site_url, version) VALUES (?, ?, ?)'
  ).bind(clientKey, site_url, version || '').run()

  return { client_key: clientKey }
}

/** 构造活跃信息更新语句 */
export function buildActivityUpdate(
  env: Env,
  reg: Registration,
  siteUrl?: string,
  version?: string
): D1PreparedStatement {
  const nextUrl = siteUrl && siteUrl !== reg.site_url ? siteUrl : reg.site_url
  const history =
    nextUrl !== reg.site_url ? appendSiteUrlHistory(reg, nextUrl, nowSql()) : reg.site_url_history

  return env.DB.prepare(
    "UPDATE registrations SET last_seen_at = datetime('now'), site_url = ?, site_url_history = ?, version = ? WHERE id = ?"
  ).bind(nextUrl, history, version ?? reg.version, reg.id)
}

/** 心跳 */
export async function touchClientActivity(
  env: Env,
  reg: Registration,
  siteUrl?: string,
  version?: string
): Promise<void> {
  await buildActivityUpdate(env, reg, siteUrl, version).run()
}

/** 编辑封禁与备注 */
export async function updateRegistration(
  env: Env,
  id: string,
  patch: PatchRegistrationRequest
): Promise<void> {
  if (patch.banned === undefined && patch.remark === undefined) {
    throw new ApiError(400, 'No fields to update')
  }

  await env.DB.prepare(
    'UPDATE registrations SET banned = COALESCE(?, banned), remark = COALESCE(?, remark) WHERE id = ?'
  )
    .bind(patch.banned ?? null, patch.remark ?? null, id)
    .run()
}
