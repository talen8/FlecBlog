import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../types/common'
import { findByClientKey, touchClientActivity } from '../services/registrations'
import { recordCall, resolveCallType } from '../services/usage'

/** 无需 client_key 的公开接口 */
const PUBLIC_PATHS = new Set(['/api/register'])

/** /api/* 统一鉴权与使用记录 */
export const clientAuth = createMiddleware<AppEnv>(async (c, next) => {
  if (PUBLIC_PATHS.has(c.req.path)) return next()

  const clientKey = c.req.header('X-Client-Key')
  if (!clientKey) return c.json({ error: 'Unauthorized' }, 401)

  const reg = await findByClientKey(c.env, clientKey)
  if (!reg) return c.json({ error: '该功能需要官方版本' }, 401)
  if (reg.banned === 1) return c.json({ error: '该部署已被封禁' }, 403)

  const reqVersion = c.req.header('X-Version')
  if (reqVersion && reg.version && reqVersion !== reg.version) {
    return c.json({ error: '疑似非官方版本，请重启容器后重试' }, 409)
  }

  const siteUrl = c.req.header('X-Site-Url') || reg.site_url
  await touchClientActivity(c.env, reg, siteUrl)

  const callType = resolveCallType(c.req.path)
  if (callType) {
    try {
      await recordCall(c.env, {
        clientKey: reg.client_key,
        siteUrl,
        version: reg.version,
        callType,
      })
    } catch (error) {
      console.error('[panel] 记录接口调用失败', error)
    }
  }

  await next()
})
