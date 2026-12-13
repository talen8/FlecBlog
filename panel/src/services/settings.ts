import type { Env } from '../types/common'
import type { Settings } from '../types/settings'

/** 设置键 */
const SETTING_KEYS: Array<keyof Settings> = [
  'github_repo',
  'github_token',
  'ai_base_url',
  'ai_api_key',
  'ai_model',
  'hosted_storage_url',
  'hosted_storage_token',
]

/** 读取设置 */
export async function getSettings(env: Env): Promise<Settings> {
  const statement = env.DB.prepare('SELECT key, value FROM settings')
  const result = await statement.all<{ key: string; value: string }>()
  const values = new Map(result.results.map((row) => [row.key, row.value]))
  return Object.fromEntries(
    SETTING_KEYS.map((key) => [key, values.get(key) || ''])
  ) as unknown as Settings
}

/** 保存设置 */
export async function saveSettings(env: Env, input: Partial<Settings>) {
  for (const key of SETTING_KEYS) {
    const value = input[key]
    if (value !== undefined) {
      await env.DB.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
        .bind(key, value || '')
        .run()
    }
  }
}
