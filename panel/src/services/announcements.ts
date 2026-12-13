import type { Announcement, CreateAnnouncementRequest } from '../types/announcements'
import type { Env, PageQuery, PageResult } from '../types/common'
import { paginate } from '../utils'

/** 最近公告 */
export async function listRecent(env: Env): Promise<Announcement[]> {
  const result = await env.DB.prepare(
    `SELECT id, title, content, link, created_at FROM announcements
     WHERE created_at >= datetime('now', '-1 day')
     ORDER BY created_at DESC`
  ).all<Announcement>()
  return result.results
}

/** 公告列表 */
export async function listAnnouncements(
  env: Env,
  query: PageQuery
): Promise<PageResult<Announcement>> {
  return paginate<Announcement>(
    env,
    'SELECT id, title, content, link, created_at FROM announcements ORDER BY created_at DESC LIMIT ? OFFSET ?',
    'SELECT COUNT(*) AS total FROM announcements',
    query
  )
}

/** 新增公告 */
export async function createAnnouncement(env: Env, input: CreateAnnouncementRequest) {
  await env.DB.prepare('INSERT INTO announcements (title, content, link) VALUES (?, ?, ?)')
    .bind(input.title, input.content, input.link || null)
    .run()
}

/** 删除公告 */
export async function deleteAnnouncement(env: Env, id: string) {
  await env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(id).run()
}
