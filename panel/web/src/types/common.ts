/** 分页查询参数 */
export interface PageQuery {
  limit?: number
  offset?: number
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