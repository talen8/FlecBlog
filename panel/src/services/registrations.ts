import type { Env, PageQuery, PageResult, RegisterInput, Registration, SiteUrlHistoryEntry } from '../types'
import { ApiError, isValidSiteUrl, nowSql, parseJson, updateRow } from '../utils'

type RegisterResult = { status: 'ok' } | { client_key: string }

/** 管理端输出：站点历史由 JSON 文本拆成数组 */
type AdminRegistration = Omit<Registration, 'site_url_history'> & {
  site_url_history: SiteUrlHistoryEntry[]
}

/** 将数据库行转为管理端输出：站点历史拆成数组 */
function toAdminRegistration(row: Registration): AdminRegistration {
  return { ...row, site_url_history: parseJson<SiteUrlHistoryEntry[]>(row.site_url_history, []) }
}

/** 计算站点地址变更后的历史：旧地址补 last_seen，新地址补 first_seen/last_seen */
export function appendSiteUrlHistory(reg: Registration, nextUrl: string, now: string): string {
  const history = parseJson<SiteUrlHistoryEntry[]>(reg.site_url_history, [])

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

/** 官方部署密钥校验：仅在配置了 PANEL_API_KEY 时生效 */
function assertApiKey(env: Env, apiKey?: string) {
  if (env.PANEL_API_KEY && apiKey !== env.PANEL_API_KEY) {
    throw new ApiError(401, 'Unauthorized')
  }
}

/** 按 client_key 查询部署注册信息 */
export async function findByClientKey(env: Env, clientKey: string): Promise<Registration | null> {
  return env.DB.prepare('SELECT * FROM registrations WHERE client_key = ?')
    .bind(clientKey)
    .first<Registration>()
}

/** 按 ID 查询部署注册信息 */
export async function findById(env: Env, id: string): Promise<AdminRegistration | null> {
  const row = await env.DB.prepare('SELECT * FROM registrations WHERE id = ?')
    .bind(id)
    .first<Registration>()
  return row ? toAdminRegistration(row) : null
}

/** 按最后活跃时间倒序分页列出部署 */
export async function listRegistrations(
  env: Env,
  query: PageQuery
): Promise<PageResult<AdminRegistration>> {
  const [page, count] = await Promise.all([
    env.DB.prepare('SELECT * FROM registrations ORDER BY last_seen_at DESC LIMIT ? OFFSET ?')
      .bind(query.limit, query.offset)
      .all<Registration>(),
    env.DB.prepare('SELECT COUNT(*) AS total FROM registrations').first<{ total: number }>(),
  ])
  return {
    items: page.results.map(toAdminRegistration),
    total: count?.total ?? 0,
    limit: query.limit,
    offset: query.offset,
  }
}

/** 注册或心跳：已有 client_key 走心跳，否则按站点地址复用或新建注册，返回结构保持不变 */
export async function registerOrHeartbeat(env: Env, input: RegisterInput): Promise<RegisterResult> {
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

  // 同一站点地址重新注册：复用原 client_key
  const sameSite = await env.DB.prepare('SELECT * FROM registrations WHERE site_url = ?')
    .bind(site_url)
    .first<Registration>()
  if (sameSite) {
    await env.DB.prepare(
      "UPDATE registrations SET version = ?, last_seen_at = datetime('now') WHERE id = ?"
    ).bind(version || '', sameSite.id).run()
    return { client_key: sameSite.client_key }
  }

  // 历史域名回迁：复用旧部署的 client_key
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

/** 鉴权通过后刷新部署活跃时间与站点地址历史 */
/** 心跳：刷新活跃时间，站点地址变化时同步历史，版本变化时更新版本号 */
export async function touchClientActivity(
  env: Env,
  reg: Registration,
  siteUrl?: string,
  version?: string
): Promise<void> {
  const changedSiteUrl = siteUrl && siteUrl !== reg.site_url ? siteUrl : undefined

  await updateRow(
    env,
    'registrations',
    { column: 'id', value: reg.id },
    {
      site_url: changedSiteUrl,
      site_url_history: changedSiteUrl ? appendSiteUrlHistory(reg, changedSiteUrl, nowSql()) : undefined,
      version: version !== undefined && version !== reg.version ? version : undefined,
    },
    { last_seen_at: "datetime('now')" }
  )
}

/** 管理端编辑封禁状态与备注，无字段变更时抛 400 */
export async function updateRegistration(
  env: Env,
  id: string,
  patch: { banned?: 0 | 1; remark?: string }
): Promise<void> {
  const updated = await updateRow(env, 'registrations', { column: 'id', value: id }, patch)
  if (updated === 0) throw new ApiError(400, 'No fields to update')
}
