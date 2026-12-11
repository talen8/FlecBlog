import type { Env, PanelSettings } from '../types'

/** 键值配置项 */
interface Setting {
  key: string
  value: string
  updated_at?: string
}

/** 设置键 */
const SETTING_KEYS: Array<keyof PanelSettings> = [
  'github_repo',
  'github_token',
  'ai_base_url',
  'ai_api_key',
  'ai_model',
  'hosted_storage_url',
  'hosted_storage_token',
]

/** 读取设置 */
export async function getSettings(env: Env): Promise<PanelSettings> {
  const result = await env.DB.prepare('SELECT key, value FROM settings').all<Setting>()
  const values = new Map(result.results.map((row) => [row.key, row.value]))
  return Object.fromEntries(
    SETTING_KEYS.map((key) => [key, values.get(key) || ''])
  ) as unknown as PanelSettings
}

/** 保存设置 */
export async function saveSettings(env: Env, input: Partial<PanelSettings>) {
  for (const key of SETTING_KEYS) {
    const value = input[key]
    if (value !== undefined) {
      await env.DB.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
        .bind(key, value || '')
        .run()
    }
  }
}
