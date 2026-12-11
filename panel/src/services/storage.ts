import type { Env } from '../types'
import { ApiError, normalizeBaseUrl } from '../utils'
import { getSettings } from './settings'

/** 系统设置中的托管存储配置 */
interface HostedStorageConfig {
  baseUrl: string
  token: string
}

/** 读取托管存储配置，未配置时返回 null */
export async function getHostedStorageConfig(env: Env): Promise<HostedStorageConfig | null> {
  const { hosted_storage_url, hosted_storage_token } = await getSettings(env)
  if (!hosted_storage_url || !hosted_storage_token) return null
  return { baseUrl: normalizeBaseUrl(hosted_storage_url), token: hosted_storage_token }
}

/** 上传文件到托管存储，返回可访问 URL */
export async function uploadToHostedStorage(
  config: HostedStorageConfig,
  file: File
): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)

  try {
    const resp = await fetch(`${config.baseUrl}/upload?returnFormat=full`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.token}` },
      body: formData,
    })

    const result = await resp.json<any>()
    if (!Array.isArray(result) || result.length === 0 || !result[0].src) {
      throw new Error(resp.ok ? '上传失败：响应格式异常' : `托管存储服务返回 ${resp.status}`)
    }

    return result[0].publicUrl || result[0].src
  } catch (error) {
    console.error('[panel] 托管存储上传失败', error)
    throw new ApiError(502, '托管存储服务暂时不可用')
  }
}
