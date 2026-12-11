/** 后端返回的版本行（enabled 为 0/1） */
export interface VersionRow {
  id: number
  version: string
  date: string
  changes: string
  enabled: 0 | 1
  created_at?: string
}

/** 前端使用的版本（enabled 归一化为 boolean） */
export interface Version {
  id: number
  version: string
  date: string
  changes: string
  enabled: boolean
  created_at?: string
}

/** 公告信息 */
export interface Announcement {
  id: number
  title: string
  content: string
  link?: string | null
  created_at: string
}

/** banned: 0 正常 / 1 封禁 / 2 已解封 */
export type BanStatus = 0 | 1 | 2

/** 部署注册信息，site_url_history 为 JSON 字符串 */
export interface Registration {
  id: number
  client_key: string
  site_url: string
  site_url_history: string
  version: string
  first_seen_at: string
  last_seen_at: string
  banned: BanStatus
  remark: string
}

/** 站点地址历史记录 */
export interface SiteUrlHistoryEntry {
  url: string
  first_seen: string
  last_seen: string
}

/** 接口调用类型 */
export type CallType = 'ai' | 'versions' | 'storage' | 'announcements'

/** 单条接口调用记录 */
export interface CallLog {
  id: number
  created_at: string
  site_url: string
  version: string
  client_key: string
  call_type: CallType
}

/** 分页查询参数 */
export interface PageQuery {
  limit?: number
  offset?: number
}

/** 分页结果 */
export interface PageResult<T> {
  items: T[]
  total: number
  limit: number
  offset: number
}

/** 管理端系统设置 */
export interface AppSettings {
  github_repo: string
  github_token: string
  ai_base_url: string
  ai_api_key: string
  ai_model: string
  hosted_storage_url: string
  hosted_storage_token: string
}

/** 版本更新请求体 */
export interface VersionUpdatePayload {
  date?: string
  changes?: string
  enabled?: boolean
}

/** 部署更新请求体 */
export interface RegistrationUpdatePayload {
  banned: BanStatus
  remark: string
}