import type { Env, PageQuery, PageResult } from '../types'

/** 公告信息 */
interface Announcement {
  id: number
  title: string
  content: string
  link: string | null
  created_at?: string
}

/** 客户端接口：仅返回最近 24 小时内的公告 */
export async function listRecent(env: Env): Promise<Announcement[]> {
  const result = await env.DB.prepare(
    `SELECT id, title, content, link FROM announcements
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
  const [page, count] = await Promise.all([
    env.DB.prepare(
      'SELECT id, title, content, link, created_at FROM announcements ORDER BY created_at DESC LIMIT ? OFFSET ?'
    )
      .bind(query.limit, query.offset)
      .all<Announcement>(),
    env.DB.prepare('SELECT COUNT(*) AS total FROM announcements').first<{ total: number }>(),
  ])
  return { items: page.results, total: count?.total ?? 0, limit: query.limit, offset: query.offset }
}

/** 新增公告 */
export async function createAnnouncement(
  env: Env,
  input: { title: string; content: string; link?: string }
) {
  await env.DB.prepare('INSERT INTO announcements (title, content, link) VALUES (?, ?, ?)')
    .bind(input.title, input.content, input.link || null)
    .run()
}

/** 删除公告 */
export async function deleteAnnouncement(env: Env, id: string) {
  await env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(id).run()
}
