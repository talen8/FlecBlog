/** 封禁状态 */
export type BanStatus = 0 | 1

/** 部署注册输出 */
export interface RegistrationResponse {
  id: number
  client_key: string
  site_url: string
  api_url: string
  version: string
  first_seen_at: string
  last_seen_at: string
  banned: BanStatus
  remark: string
}

/** 部署更新请求体 */
export interface PatchRegistrationRequest {
  banned?: BanStatus
  remark?: string
}
