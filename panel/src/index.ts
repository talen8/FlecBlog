import { Hono, type Context } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import type { AppEnv } from './types'
import { handleError } from './utils'
import { clientAuth } from './middleware/client-auth'
import api from './routes/api'
import admin from './routes/admin'

const app = new Hono<AppEnv>()

// 全局中间件
app.use('*', cors({ origin: (origin) => origin, credentials: true }))
app.use('*', logger())
app.use('/api/*', clientAuth)

// 客户端接口 / 管理端接口
app.route('/api', api)
app.route('/admin', admin)

app.onError(handleError)

// SPA 兜底
const serveSpa = (c: Context<AppEnv>) => c.env.ASSETS.fetch(new URL('/index.html', c.req.url))

app.get('/', serveSpa)
app.get('/*', (c) => {
  const { path } = c.req
  if (path.startsWith('/admin/') || path.startsWith('/api/')) return c.notFound()
  return serveSpa(c)
})

export default app
