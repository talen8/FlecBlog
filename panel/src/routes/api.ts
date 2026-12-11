import { Hono } from 'hono'
import type { AppEnv, ChatRequestBody, RegisterInput } from '../types'
import { ApiError } from '../utils'
import { registerOrHeartbeat } from '../services/registrations'
import { listEnabledVersions } from '../services/versions'
import { listRecent } from '../services/announcements'
import { forwardToUpstream, getAIConfig } from '../services/ai'
import { getHostedStorageConfig, uploadToHostedStorage } from '../services/storage'

/** 注册接口：POST /api/register */
const registerApi = new Hono<AppEnv>()

registerApi.post('/', async (c) => {
  const body = await c.req.json<RegisterInput>()
  return c.json(await registerOrHeartbeat(c.env, body))
})

/** 版本接口：GET /api/versions（顶层数组，供 Go 客户端直接解码） */
const versionsApi = new Hono<AppEnv>()

versionsApi.get('/', async (c) => c.json(await listEnabledVersions(c.env, 10)))

/** 公告接口：GET /api/announcements */
const announcementsApi = new Hono<AppEnv>()

announcementsApi.get('/', async (c) => c.json(await listRecent(c.env)))

/** 连通性探针：GET /api/ping */
const pingApi = new Hono<AppEnv>()

pingApi.get('/', (c) => c.json({ status: 'ok' }))

/** AI 代理接口：POST /api/ai */
const aiApi = new Hono<AppEnv>()

aiApi.post('/', async (c) => {
  const config = await getAIConfig(c.env)
  if (!config) {
    throw new ApiError(503, '未配置 AI 服务')
  }

  const body = await c.req.json<ChatRequestBody>()
  if (!Array.isArray(body.messages)) {
    throw new ApiError(400, '缺少 messages 字段')
  }

  const upstream = await forwardToUpstream(config, body)
  return new Response(JSON.stringify(upstream.body), {
    status: upstream.status,
    headers: { 'Content-Type': 'application/json' },
  })
})

/** 托管存储上传代理：POST /api/storage/upload */
const storageApi = new Hono<AppEnv>()

storageApi.post('/upload', async (c) => {
  const config = await getHostedStorageConfig(c.env)
  if (!config) {
    throw new ApiError(503, '未配置托管存储服务（hosted_storage_url / hosted_storage_token）')
  }

  const formData = await c.req.formData()
  const file = formData.get('file')
  if (typeof file !== 'object' || file === null) {
    throw new ApiError(400, '缺少文件字段 file')
  }

  return c.json({ url: await uploadToHostedStorage(config, file) })
})

/** 客户端接口总入口，挂载于 /api */
const api = new Hono<AppEnv>()

api.route('/register', registerApi)
api.route('/versions', versionsApi)
api.route('/announcements', announcementsApi)
api.route('/ping', pingApi)
api.route('/ai', aiApi)
api.route('/storage', storageApi)

export default api
