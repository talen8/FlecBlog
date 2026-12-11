/** Cloudflare Worker 运行时绑定 */
export interface Env {
  DB: D1Database
  ASSETS: Fetcher
  PANEL_API_KEY?: string
}

/** Hono 通用上下文类型 */
export type AppEnv = { Bindings: Env }

/** 分页查询参数 */
export interface PageQuery {
  limit: number
  offset: number
}

/** 分页结果 */
export interface PageResult<T> {
  items: T[]
  total: number
  limit: number
  offset: number
}

/** 可统计的接口类型 */
export type CallType = 'ai' | 'versions' | 'storage' | 'announcements'

/** 部署注册信息 */
export interface Registration {
  id: number
  client_key: string
  site_url: string
  site_url_history: string
  version: string
  first_seen_at: string
  last_seen_at: string
  banned: number
  remark: string
}

/** 注册或心跳请求体 */
export interface RegisterInput {
  client_key?: string
  api_key?: string
  site_url: string
  version?: string
}

/** 站点地址变更历史条目 */
export interface SiteUrlHistoryEntry {
  url: string
  first_seen: string
  last_seen: string
}

/** 管理端可编辑的版本字段 */
export interface VersionPatch {
  date?: string
  changes?: string
  enabled?: boolean
}

/** 管理端维护的系统设置 */
export interface PanelSettings {
  github_repo: string
  github_token: string
  ai_base_url: string
  ai_api_key: string
  ai_model: string
  hosted_storage_url: string
  hosted_storage_token: string
}

/** OpenAI 兼容的聊天请求体（仅透传必要字段） */
export interface ChatRequestBody {
  messages: unknown[]
  stream?: boolean
  temperature?: number
  max_tokens?: number
}
