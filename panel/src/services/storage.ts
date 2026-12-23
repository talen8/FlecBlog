import type { Context } from 'hono'
import type { AppEnv, Env } from '../types/common'
import { ApiError } from '../utils'
import { getSettings } from './settings'

/** 公开文件访问地址 */
export const FILE_BASE_URL = 'https://sp.flec.top'
/** 公开文件访问域名 */
export const FILE_HOST = new URL(FILE_BASE_URL).host

/** Telegram 配置 */
interface TelegramConfig {
  token: string
  chatId: string
}

/** Telegram 文档信息 */
interface TelegramDocument {
  file_id: string
  file_name?: string
  mime_type?: string
  file_size?: number
}

/** Telegram 上传响应 */
interface TelegramSendResponse {
  ok: boolean
  result?: { document?: TelegramDocument }
  description?: string
}

/** Telegram 图片尺寸信息 */
interface TelegramPhotoSize {
  file_id: string
  width: number
  height: number
  file_size?: number
}

/** Telegram sendPhoto 响应 */
interface TelegramSendPhotoResponse {
  ok: boolean
  result?: { photo?: TelegramPhotoSize[] }
  description?: string
}

/** Telegram getFile 响应 */
interface TelegramGetFileResponse {
  ok: boolean
  result?: { file_path?: string }
  description?: string
}

/** D1 文件记录 */
interface FileRecord {
  file_id: string
  file_name: string
  mime_type: string
}

/** 读取 Telegram 配置 */
async function getTelegramConfig(env: Env): Promise<TelegramConfig | null> {
  const { telegram_bot_token, telegram_chat_id } = await getSettings(env)
  if (!telegram_bot_token || !telegram_chat_id) return null
  return { token: telegram_bot_token, chatId: telegram_chat_id }
}

/** 拼接公开访问地址 */
export function buildPublicUrl(id: string, fileName: string): string {
  const match = /\.([A-Za-z0-9]+)$/.exec(fileName)
  return `${FILE_BASE_URL}/${id}${match ? `.${match[1].toLowerCase()}` : ''}`
}

/** 从公开访问地址提取文件 id */
export function parsePublicFileId(value: string): string {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new ApiError(400, '无效的文件地址')
  }
  if (url.host !== FILE_HOST) throw new ApiError(400, '无效的文件地址')
  const id = url.pathname.slice(1).split('.')[0]
  if (!id) throw new ApiError(400, '无效的文件地址')
  return id
}

/** 上传文件到 Telegram 并写入索引，图片走 sendPhoto 自动压缩 */
export async function uploadToTelegram(env: Env, file: File, clientKey: string): Promise<string> {
  const isImage = file.type.startsWith('image/')
  const maxSize = (isImage ? 10 : 20) * 1024 * 1024
  if (file.size > maxSize) {
    throw new ApiError(413, isImage ? '图片不能超过 10MB' : '文件不能超过 20MB')
  }

  const config = await getTelegramConfig(env)
  if (!config) throw new ApiError(503, '未配置 Telegram 存储')

  const formData = new FormData()
  formData.append('chat_id', config.chatId)
  formData.append(isImage ? 'photo' : 'document', file, file.name)

  let response: Response
  try {
    response = await fetch(
      `https://api.telegram.org/bot${config.token}/${isImage ? 'sendPhoto' : 'sendDocument'}`,
      { method: 'POST', body: formData }
    )
  } catch (error) {
    console.error('[panel] Telegram 上传失败', error)
    throw new ApiError(502, 'Telegram 服务暂时不可用')
  }

  let fileId: string
  let fileName = file.name
  let mimeType = file.type || 'application/octet-stream'
  let size = file.size

  if (isImage) {
    const result = await response.json<TelegramSendPhotoResponse>()
    const photo = result.result?.photo?.at(-1)
    if (!response.ok || !result.ok || !photo) {
      console.error('[panel] Telegram 上传失败', response.status, result)
      throw new ApiError(502, result.description || 'Telegram 上传失败')
    }
    fileId = photo.file_id
    mimeType = 'image/jpeg'
    size = photo.file_size ?? file.size
  } else {
    const result = await response.json<TelegramSendResponse>()
    const document = result.result?.document
    if (!response.ok || !result.ok || !document) {
      console.error('[panel] Telegram 上传失败', response.status, result)
      throw new ApiError(502, result.description || 'Telegram 上传失败')
    }
    fileId = document.file_id
    fileName = document.file_name || file.name
    mimeType = document.mime_type || file.type || 'application/octet-stream'
    size = document.file_size ?? file.size
  }

  const bytes = crypto.getRandomValues(new Uint8Array(8))
  const id = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

  await env.DB.prepare(
    'INSERT INTO files (id, file_id, file_name, mime_type, size, client_key) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(id, fileId, fileName, mimeType, size, clientKey)
    .run()

  return buildPublicUrl(id, fileName)
}

/** 独立文件域名公开访问 */
export async function servePublicFile(c: Context<AppEnv>, name: string): Promise<Response> {
  const id = name.split('.')[0]
  if (!id) throw new ApiError(404, '文件不存在')

  const record = await c.env.DB.prepare(
    'SELECT file_id, file_name, mime_type FROM files WHERE id = ?'
  )
    .bind(id)
    .first<FileRecord>()
  if (!record) throw new ApiError(404, '文件不存在')

  const range = c.req.header('Range')
  const origin = c.req.header('Origin')
  const cacheKey = new Request(
    `${FILE_BASE_URL}/${id}?name=${encodeURIComponent(record.file_name)}`
  )
  const etag = `"${id}"`

  if (c.req.header('If-None-Match') === etag) {
    return new Response(null, { status: 304, headers: { 'Cache-Control': 'no-cache, must-revalidate', ETag: etag } })
  }

  if (!range && !origin) {
    const cached = await caches.default.match(cacheKey)
    if (cached) {
      const hit = new Response(cached.body, cached)
      hit.headers.set('Cache-Control', 'no-cache, must-revalidate')
      return hit
    }
  }

  const config = await getTelegramConfig(c.env)
  if (!config) throw new ApiError(503, 'Telegram 存储未配置')

  let meta: Response
  try {
    meta = await fetch(
      `https://api.telegram.org/bot${config.token}/getFile?file_id=${encodeURIComponent(record.file_id)}`
    )
  } catch (error) {
    console.error('[panel] Telegram getFile 失败', error)
    throw new ApiError(502, 'Telegram 服务暂时不可用')
  }

  const info = await meta.json<TelegramGetFileResponse>().catch(() => null)
  if (!meta.ok || !info?.ok) throw new ApiError(502, 'Telegram 服务暂时不可用')
  if (!info.result?.file_path) throw new ApiError(404, '文件不存在')

  let upstream: Response
  try {
    upstream = await fetch(
      `https://api.telegram.org/file/bot${config.token}/${info.result.file_path}`,
      range ? { headers: { Range: range } } : undefined
    )
    if (!upstream.ok && upstream.status !== 206) {
      throw new Error(`Telegram 返回 ${upstream.status}`)
    }
  } catch (error) {
    console.error('[panel] Telegram 文件下载失败', error)
    throw new ApiError(502, 'Telegram 文件下载失败')
  }

  const headers = new Headers()
  headers.set('Content-Type', record.mime_type)
  const disposition = /^(image|video|audio)\/|^application\/pdf$/.test(record.mime_type)
    ? 'inline'
    : 'attachment'
  headers.set(
    'Content-Disposition',
    `${disposition}; filename*=UTF-8''${encodeURIComponent(record.file_name)}`
  )
  headers.set('Cache-Control', 'no-cache, must-revalidate')
  headers.set('ETag', etag)
  headers.set('Accept-Ranges', 'bytes')
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Access-Control-Allow-Origin', '*')
  if (record.mime_type === 'image/svg+xml') {
    headers.set('Content-Security-Policy', "default-src 'none'")
  }

  const contentRange = upstream.headers.get('Content-Range')
  if (contentRange) headers.set('Content-Range', contentRange)
  const contentLength = upstream.headers.get('Content-Length')
  if (contentLength) headers.set('Content-Length', contentLength)

  const response = new Response(upstream.body, { status: upstream.status, headers })

  if (!range && !origin && upstream.status === 200) {
    const cacheable = response.clone()
    cacheable.headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    c.executionCtx.waitUntil(caches.default.put(cacheKey, cacheable))
  }

  return response
}