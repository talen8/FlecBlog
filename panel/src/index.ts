import { Hono, type Context } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import type { AppEnv } from './types/common'
import { handleError } from './utils'
import { clientAuth } from './middleware/client-auth'
import { adminAuth } from './middleware/admin-auth'
import { FILE_HOST, servePublicFile } from './services/storage'
import api from './routes/api'
import admin from './routes/admin'
import auth from './routes/auth'

const app = new Hono<AppEnv>()

// 全局中间件
app.use('*', logger())

// 独立文件域名只提供根路径公开文件访问
app.use('*', async (c, next) => {
  if (new URL(c.req.url).host !== FILE_HOST) return next()
  const name = c.req.path.slice(1)
  if (c.req.method !== 'GET' || !name || name.includes('/')) return c.notFound()
  return servePublicFile(c, name)
})

app.use('/api/*', cors({ origin: (origin) => origin, credentials: true }))
app.use('/api/*', clientAuth)
app.use('/admin/*', adminAuth)

// 客户端接口 / 管理端接口 / 登录接口
app.route('/api', api)
app.route('/admin', admin)
app.route('/auth', auth)

app.onError(handleError)

// SPA 兜底
const serveSpa = (c: Context<AppEnv>) => c.env.ASSETS.fetch(new URL('/index.html', c.req.url))

app.get('*', (c) => {
  const { path } = c.req
  if (path.startsWith('/admin/') || path.startsWith('/api/')) return c.notFound()
  return serveSpa(c)
})

export default app
