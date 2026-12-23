import type { Env } from '../types/common'

/** 会话 Cookie 名 */
export const SESSION_COOKIE = 'panel_session'

/** 会话有效期（秒） */
export const SESSION_TTL = 60 * 60 * 24 * 7

/** PBKDF2 派生密钥长度（字节） */
const KEY_LENGTH = 32

/** 文本编码器 */
const encoder = new TextEncoder()

/** 管理员凭据 */
interface Credentials {
  username: string
  key: string
}

/** 读取管理员凭据 */
export function readCredentials(env: Env): Credentials | null {
  const username = env.ADMIN_USERNAME?.trim()
  const key = env.ADMIN_PASSWORD_HASH?.trim()
  return username && key ? { username, key } : null
}

/** base64 转字节 */
function fromBase64(value: string): Uint8Array | null {
  try {
    const binary = atob(value)
    return Uint8Array.from(binary, (char) => char.charCodeAt(0))
  } catch {
    return null
  }
}

/** 常量时间比较 */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

/** 计算 HMAC-SHA256 签名 */
async function sign(key: string, payload: string): Promise<Uint8Array> {
  const material = await crypto.subtle.importKey(
    'raw',
    encoder.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  return new Uint8Array(await crypto.subtle.sign('HMAC', material, encoder.encode(payload)))
}

/** 校验密码 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algorithm, iterationText, saltText, hashText] = stored.split('$')
  if (algorithm !== 'pbkdf2_sha256') return false

  const iterations = Number(iterationText)
  const salt = fromBase64(saltText ?? '')
  const expected = fromBase64(hashText ?? '')
  if (!Number.isInteger(iterations) || iterations < 1 || !salt || !expected) return false

  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    KEY_LENGTH * 8
  )
  return timingSafeEqual(new Uint8Array(bits), expected)
}

/** 签发会话 token */
export async function createSession(key: string): Promise<string> {
  const payload = `v1.${Math.floor(Date.now() / 1000) + SESSION_TTL}`
  const bytes = await sign(key, payload)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return `${payload}.${btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`
}

/** 解析请求携带的会话 */
export async function resolveSession(env: Env, token: string | undefined): Promise<Credentials | null> {
  const credentials = readCredentials(env)
  if (!credentials || !token) return null

  const parts = token.split('.')
  if (parts.length !== 3 || parts[0] !== 'v1') return null

  const normalized = parts[2].replace(/-/g, '+').replace(/_/g, '/')
  const signature = fromBase64(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='))
  if (!signature || !timingSafeEqual(signature, await sign(credentials.key, `${parts[0]}.${parts[1]}`))) {
    return null
  }

  const expiresAt = Number(parts[1])
  return Number.isInteger(expiresAt) && expiresAt > Math.floor(Date.now() / 1000) ? credentials : null
}
