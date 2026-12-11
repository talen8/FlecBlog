import type { ChatRequestBody, Env } from '../types'
import { ApiError, normalizeBaseUrl } from '../utils'
import { getSettings } from './settings'

/** 系统设置中的 AI 配置 */
interface AIConfig {
  baseUrl: string
  apiKey: string
  model: string
}

/** 上游返回的状态码与响应体 */
interface UpstreamResult {
  body: unknown
  status: number
}

/** 读取系统设置中的 AI 配置 */
export async function getAIConfig(env: Env): Promise<AIConfig | null> {
  const { ai_base_url, ai_api_key, ai_model } = await getSettings(env)

  if (!ai_base_url || !ai_api_key || !ai_model) return null
  return { baseUrl: normalizeBaseUrl(ai_base_url), apiKey: ai_api_key, model: ai_model }
}

/** 将请求转发到 OpenAI 兼容接口 */
export async function forwardToUpstream(
  config: AIConfig,
  originalBody: ChatRequestBody
): Promise<UpstreamResult> {
  const payload: Record<string, unknown> = { model: config.model, messages: originalBody.messages }

  if (originalBody.stream) payload.stream = true
  if (originalBody.temperature !== undefined) payload.temperature = originalBody.temperature
  if (originalBody.max_tokens !== undefined) payload.max_tokens = originalBody.max_tokens

  try {
    const resp = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(60000),
    })

    const respBody = await resp.json<unknown>()

    if (resp.status >= 500) {
      throw new Error(`上游返回 ${resp.status}: ${JSON.stringify(respBody)}`)
    }

    return { body: respBody, status: resp.status }
  } catch (error) {
    console.error('[panel] AI 上游请求失败', error)
    throw new ApiError(502, 'AI 服务暂时不可用')
  }
}
