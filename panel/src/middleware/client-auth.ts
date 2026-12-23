import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../types/common'
import { findByClientKey } from '../services/registrations'
import { recordClientCall } from '../services/usage'

/** 无需 client_key 的公开接口 */
const PUBLIC_PATHS = new Set(['/api/register'])

/** /api/* 统一鉴权与使用记录 */
export const clientAuth = createMiddleware<AppEnv>(async (c, next) => {
  if (PUBLIC_PATHS.has(c.req.path)) return next()

  const clientKey = c.req.header('X-Client-Key')
  if (!clientKey) return c.json({}, 401)

  const reg = await findByClientKey(c.env, clientKey)
  if (!reg) return c.json({}, 401)
  if (reg.banned === 1) return c.json({}, 403)

  if (reg.is_official !== 1) return c.json({}, 403)

  const siteUrl = c.req.header('X-Site-Url') || reg.site_url
  try {
    await recordClientCall(c.env, reg, siteUrl, c.req.path)
  } catch (error) {
    console.error('[panel] 记录接口调用失败', error)
  }

  await next()
})
