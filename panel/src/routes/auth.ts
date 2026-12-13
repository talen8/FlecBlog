import { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import type { AppEnv } from '../types/common'
import { ApiError } from '../utils'
import {
  SESSION_COOKIE,
  SESSION_TTL,
  createSession,
  readCredentials,
  resolveSession,
  verifyPassword,
} from '../services/auth'

/** 会话 Cookie 属性 */
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'Strict',
  path: '/',
} as const

/** 登录接口 /auth */
const auth = new Hono<AppEnv>()

/** POST /auth/login 登录 */
auth.post('/login', async (c) => {
  const credentials = readCredentials(c.env)
  const body = await c.req.json<{ username?: string; password?: string }>().catch(() => null)
  const username = body?.username?.trim() ?? ''
  const password = body?.password ?? ''

  const passwordMatched = credentials
    ? await verifyPassword(password, credentials.key)
    : false

  if (!credentials || !passwordMatched || username !== credentials.username) {
    await new Promise((resolve) => setTimeout(resolve, 500))
    throw new ApiError(401, '用户名或密码错误')
  }

  setCookie(c, SESSION_COOKIE, await createSession(credentials.key), {
    ...COOKIE_OPTIONS,
    maxAge: SESSION_TTL,
  })
  return c.json({ username: credentials.username })
})

/** POST /auth/logout 退出登录 */
auth.post('/logout', (c) => {
  deleteCookie(c, SESSION_COOKIE, COOKIE_OPTIONS)
  return c.json({ success: true })
})

/** GET /auth/me 当前登录用户 */
auth.get('/me', async (c) => {
  const session = await resolveSession(c.env, getCookie(c, SESSION_COOKIE))
  if (!session) throw new ApiError(401, '未登录')
  return c.json({ username: session.username })
})

export default auth
