import type { Env, PageQuery, PageResult, VersionPatch } from '../types'
import { ApiError, updateRow } from '../utils'
import { getSettings } from './settings'

/** 版本信息 */
interface Version {
  id: number
  version: string
  date: string
  changes: string
  enabled: number
  created_at?: string
}

interface GitHubRelease {
  tag_name: string
  published_at: string
}

/** 同步结果 */
interface SyncResult {
  success: boolean
  count: number
  error?: string
}

/** 已启用的版本列表（/api/versions），按发布日期倒序 */
export async function listEnabledVersions(env: Env, limit: number): Promise<Version[]> {
  const result = await env.DB.prepare(
    'SELECT id, version, date, changes FROM versions WHERE enabled = 1 ORDER BY date DESC LIMIT ?'
  ).bind(limit).all<Version>()
  return result.results
}

/** 版本列表 */
export async function listVersions(env: Env, query: PageQuery): Promise<PageResult<Version>> {
  const [page, count] = await Promise.all([
    env.DB.prepare('SELECT * FROM versions ORDER BY date DESC LIMIT ? OFFSET ?')
      .bind(query.limit, query.offset)
      .all<Version>(),
    env.DB.prepare('SELECT COUNT(*) AS total FROM versions').first<{ total: number }>(),
  ])
  return { items: page.results, total: count?.total ?? 0, limit: query.limit, offset: query.offset }
}

/** 更新版本字段 */
export async function updateVersion(env: Env, version: string, patch: VersionPatch) {
  const updated = await updateRow(
    env,
    'versions',
    { column: 'version', value: version },
    {
      date: patch.date,
      changes: patch.changes,
      enabled: patch.enabled === undefined ? undefined : patch.enabled ? 1 : 0,
    }
  )
  if (updated === 0) throw new ApiError(400, 'No fields')
}

/** 删除版本 */
export async function deleteVersion(env: Env, version: string) {
  await env.DB.prepare('DELETE FROM versions WHERE version = ?').bind(version).run()
}

/** 同步版本 */
export async function syncGitHubReleases(env: Env): Promise<SyncResult> {
  const { github_repo, github_token } = await getSettings(env)
  if (!github_repo) {
    return { success: false, count: 0, error: '请先配置 GitHub 仓库' }
  }

  const token = github_token

  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'FlecPanel/1.0',
    }
    if (token) headers.Authorization = `Bearer ${token}`

    const resp = await fetch(`https://api.github.com/repos/${github_repo}/releases?per_page=10`, { headers })

    if (!resp.ok) {
      if (resp.status === 403) {
        return { success: false, count: 0, error: 'API 速率限制，请配置 GitHub Token' }
      }
      return { success: false, count: 0, error: `GitHub API 错误: ${resp.status}` }
    }

    const releases = await resp.json<GitHubRelease[]>()
    let count = 0

    for (const release of releases) {
      if (!release.tag_name.startsWith('v')) continue

      const version = release.tag_name.substring(1)
      if (/-(alpha|beta|rc|pre|dev|snapshot|nightly)(\.\d+)?$/i.test(version)) continue

      const result = await env.DB.prepare(
        'INSERT OR IGNORE INTO versions (version, date, changes, enabled) VALUES (?, ?, ?, 0)'
      ).bind(version, release.published_at.split('T')[0], '').run()

      if (result.meta?.changes && result.meta.changes > 0) count++
    }

    return { success: true, count }
  } catch (error) {
    return {
      success: false,
      count: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
