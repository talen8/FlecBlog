import { createMiddleware } from 'hono/factory'
import { getCookie } from 'hono/cookie'
import type { AppEnv } from '../types/common'
import { SESSION_COOKIE, resolveSession } from '../services/auth'

/** /admin/* 统一校验登录态 */
export const adminAuth = createMiddleware<AppEnv>(async (c, next) => {
  if (!(await resolveSession(c.env, getCookie(c, SESSION_COOKIE)))) {
    return c.json({ error: '未登录' }, 401)
  }

  await next()
})
