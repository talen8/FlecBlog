/** 封禁状态 */
export type BanStatus = 0 | 1

/** 部署注册信息 */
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

/** 站点地址历史条目 */
export interface SiteUrlHistoryEntry {
  url: string
  first_seen: string
  last_seen: string
}

/** 部署注册输出 */
export interface RegistrationResponse {
  id: number
  client_key: string
  site_url: string
  site_url_history: SiteUrlHistoryEntry[]
  version: string
  first_seen_at: string
  last_seen_at: string
  banned: BanStatus
  remark: string
}

/** 注册请求体 */
export interface RegisterRequest {
  client_key?: string
  api_key?: string
  site_url: string
  version?: string
}

/** 部署更新请求体 */
export interface PatchRegistrationRequest {
  banned?: BanStatus
  remark?: string
}

/** 部署列表筛选 */
export interface RegistrationFilter {
  version?: string
  banned?: string
  site?: string
}