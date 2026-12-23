import type { ChatRequest } from '../types/ai'
import type { Env } from '../types/common'
import { ApiError } from '../utils'
import { getSettings } from './settings'

/** AI 配置 */
interface AIConfig {
  baseUrl: string
  apiKey: string
  model: string
}

/** 读取 AI 配置 */
export async function getAIConfig(env: Env): Promise<AIConfig | null> {
  const { ai_base_url, ai_api_key, ai_model } = await getSettings(env)

  if (!ai_base_url || !ai_api_key || !ai_model) return null
  return { baseUrl: ai_base_url.replace(/\/$/, ''), apiKey: ai_api_key, model: ai_model }
}

/** 转发到上游 */
export async function forwardToUpstream(config: AIConfig, originalBody: ChatRequest) {
  const payload = { model: config.model, messages: originalBody.messages }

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

    const body = await resp.json<unknown>()

    if (resp.status >= 500) {
      throw new Error(`上游返回 ${resp.status}: ${JSON.stringify(body)}`)
    }

    return { body, status: resp.status }
  } catch (error) {
    console.error('[panel] AI 上游请求失败', error)
    throw new ApiError(502, 'AI 服务暂时不可用')
  }
}