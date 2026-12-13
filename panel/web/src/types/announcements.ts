/** 公告信息 */
export interface Announcement {
  id: number
  title: string
  content: string
  link: string | null
  created_at: string
}

/** 新增公告请求体 */
export interface CreateAnnouncementRequest {
  title: string
  content: string
  link?: string
}