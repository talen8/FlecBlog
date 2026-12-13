import { Hono } from 'hono'
import type { ChatRequest } from '../types/ai'
import type { AppEnv } from '../types/common'
import type { RegisterRequest } from '../types/registrations'
import { ApiError } from '../utils'
import { registerOrHeartbeat } from '../services/registrations'
import { listEnabledVersions } from '../services/versions'
import { listRecent } from '../services/announcements'
import { forwardToUpstream, getAIConfig } from '../services/ai'
import { getStorageConfig, uploadToStorage } from '../services/storage'

/** 客户端接口 /api */
const api = new Hono<AppEnv>()

/** POST /api/register 注册接口 */
api.post('/register', async (c) => {
  const body = await c.req.json<RegisterRequest>()
  return c.json(await registerOrHeartbeat(c.env, body))
})

/** GET /api/versions 版本接口 */
api.get('/versions', async (c) => c.json(await listEnabledVersions(c.env, 10)))

/** GET /api/announcements 公告接口 */
api.get('/announcements', async (c) => c.json(await listRecent(c.env)))

/** GET /api/ping 连通性探针 */
api.get('/ping', (c) => c.json({ status: 'ok' }))

/** POST /api/ai AI 代理接口 */
api.post('/ai', async (c) => {
  const config = await getAIConfig(c.env)
  if (!config) {
    throw new ApiError(503, '未配置 AI 服务')
  }

  const body = await c.req.json<ChatRequest>()
  if (!Array.isArray(body.messages)) {
    throw new ApiError(400, '缺少 messages 字段')
  }

  const upstream = await forwardToUpstream(config, body)
  return new Response(JSON.stringify(upstream.body), {
    status: upstream.status,
    headers: { 'Content-Type': 'application/json' },
  })
})

/** POST /api/storage/upload 上传代理接口 */
api.post('/storage/upload', async (c) => {
  const config = await getStorageConfig(c.env)
  if (!config) {
    throw new ApiError(503, '未配置托管存储服务（hosted_storage_url / hosted_storage_token）')
  }

  const formData = await c.req.formData()
  const file = formData.get('file')
  if (typeof file !== 'object' || file === null) {
    throw new ApiError(400, '缺少文件字段 file')
  }

  return c.json({ url: await uploadToStorage(config, file) })
})

export default api