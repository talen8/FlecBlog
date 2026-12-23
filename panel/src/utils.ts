import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import type { AppEnv, Env, PageQuery, PageResult } from './types/common'

/** 带状态码的业务错误 */
export class ApiError extends Error {
  constructor(readonly status: ContentfulStatusCode, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

/** 全局错误出口 */
export function handleError(error: unknown, c: Context) {
  const isApi = c.req.path.startsWith('/api/')
  if (error instanceof ApiError) {
    if (isApi) return c.json({}, error.status)
    return c.json({ error: error.message }, error.status)
  }
  console.error(`[panel] ${c.req.method} ${c.req.path}`, error)
  if (isApi) return c.json({}, 500)
  return c.json({ error: '服务器内部错误' }, 500)
}

/** 站点展示值 */
export function siteDisplaySql(alias = ''): string {
  const prefix = alias ? `${alias}.` : ''
  return `CASE WHEN COALESCE(${prefix}site_url, '') = '' OR LOWER(${prefix}site_url) LIKE '%domain%' THEN COALESCE(${prefix}api_url, '') ELSE ${prefix}site_url END`
}

/** 解析分页参数 */
export function parsePage(c: Context<AppEnv>): PageQuery {
  const limit = Number(c.req.query('limit'))
  const offset = Number(c.req.query('offset'))
  return {
    limit: Number.isInteger(limit) && limit >= 1 ? Math.min(limit, 100) : 50,
    offset: Number.isInteger(offset) && offset >= 0 ? offset : 0,
    sortBy: c.req.query('sortBy') || undefined,
    sortOrder: c.req.query('sortOrder') === 'asc' ? 'asc' : 'desc',
  }
}

/** 通用分页查询 */
export async function paginate<T>(
  env: Env,
  selectSql: string,
  countSql: string,
  query: PageQuery,
  binds: Array<string | number> = []
): Promise<PageResult<T>> {
  const [page, count] = await Promise.all([
    env.DB.prepare(selectSql).bind(...binds, query.limit, query.offset).all<T>(),
    env.DB.prepare(countSql).bind(...binds).first<{ total: number }>(),
  ])
  return { items: page.results, total: count?.total ?? 0, limit: query.limit, offset: query.offset }
}
