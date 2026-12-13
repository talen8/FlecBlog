/** 版本信息 */
export interface Version {
  id: number
  version: string
  date: string
  changes: string
  enabled: 0 | 1
  created_at?: string
}

/** 版本更新请求体 */
export interface PatchVersionRequest {
  date?: string
  changes?: string
  enabled?: 0 | 1
}

/** GitHub 同步结果 */
export interface SyncVersionsResult {
  success: boolean
  count: number
  error?: string
}