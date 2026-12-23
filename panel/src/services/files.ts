import type { Env, PageQuery, PageResult } from '../types/common'
import type { FileFilter, FileItem } from '../types/files'
import { ApiError, paginate, siteDisplaySql } from '../utils'
import { buildPublicUrl } from './storage'

/** D1 文件记录 */
interface FileRow {
  id: string
  file_name: string
  mime_type: string
  size: number
  created_at: string
  client_key: string
  site_url: string
}

/** 文件列表 */
export async function listFiles(
  env: Env,
  query: PageQuery,
  filter: FileFilter = {}
): Promise<PageResult<FileItem>> {
  const conditions: string[] = []
  const binds: string[] = []
  if (filter.keyword) {
    conditions.push('f.file_name LIKE ?')
    binds.push(`%${filter.keyword}%`)
  }
  if (filter.mime_type) {
    conditions.push('f.mime_type LIKE ?')
    binds.push(`%${filter.mime_type}%`)
  }
  const siteSql = siteDisplaySql('r')
  if (filter.site) {
    conditions.push(`${siteSql} LIKE ?`)
    binds.push(`%${filter.site}%`)
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const result = await paginate<FileRow>(
    env,
    `SELECT f.id, f.file_name, f.mime_type, f.size, f.created_at, f.client_key,
            ${siteSql} AS site_url
     FROM files f
     LEFT JOIN registrations r ON r.client_key = f.client_key
     ${where}
     ORDER BY f.created_at DESC, f.id DESC LIMIT ? OFFSET ?`,
    `SELECT COUNT(*) AS total FROM files f
     LEFT JOIN registrations r ON r.client_key = f.client_key ${where}`,
    query,
    binds
  )

  return {
    ...result,
    items: result.items.map((row) => ({ ...row, url: buildPublicUrl(row.id, row.file_name) })),
  }
}

/** 按站点归属删除文件索引 */
export async function deleteFileIndex(env: Env, id: string, clientKey: string) {
  const result = await env.DB.prepare('DELETE FROM files WHERE id = ? AND client_key = ?')
    .bind(id, clientKey)
    .run()
  if (!result.meta.changes) throw new ApiError(404, '文件不存在')
}