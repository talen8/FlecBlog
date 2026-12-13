import type { Env, PageQuery, PageResult } from '../types/common'
import type { FileItem } from '../types/files'
import { ApiError } from '../utils'
import { buildPublicUrl } from './storage'

/** D1 文件记录 */
interface FileRow {
  id: string
  file_name: string
  mime_type: string
  size: number
  created_at: string
}

/** 文件列表 */
export async function listFiles(
  env: Env,
  query: PageQuery,
  keyword: string
): Promise<PageResult<FileItem>> {
  const pattern = keyword ? `%${keyword}%` : ''
  const where = pattern ? 'WHERE file_name LIKE ?' : ''
  const binds = pattern ? [pattern] : []

  const [page, count] = await Promise.all([
    env.DB.prepare(
      `SELECT id, file_name, mime_type, size, created_at FROM files ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`
    )
      .bind(...binds, query.limit, query.offset)
      .all<FileRow>(),
    env.DB.prepare(`SELECT COUNT(*) AS total FROM files ${where}`)
      .bind(...binds)
      .first<{ total: number }>(),
  ])

  return {
    items: page.results.map((row) => ({ ...row, url: buildPublicUrl(row.id, row.file_name) })),
    total: count?.total ?? 0,
    limit: query.limit,
    offset: query.offset,
  }
}

/** 删除文件索引 */
export async function deleteFile(env: Env, id: string) {
  const result = await env.DB.prepare('DELETE FROM files WHERE id = ?').bind(id).run()
  if (!result.meta.changes) throw new ApiError(404, '文件不存在')
}