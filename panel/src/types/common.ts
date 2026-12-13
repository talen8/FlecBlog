/** Worker 运行时绑定 */
export interface Env {
  DB: D1Database
  ASSETS: Fetcher
  PANEL_API_KEY?: string
  ADMIN_USERNAME?: string
  ADMIN_PASSWORD_HASH?: string
}

/** Hono 上下文 */
export interface AppEnv {
  Bindings: Env
}

/** 分页查询参数 */
export interface PageQuery {
  limit: number
  offset: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

/** 分页结果 */
export interface PageResult<T> {
  items: T[]
  total: number
  limit: number
  offset: number
}