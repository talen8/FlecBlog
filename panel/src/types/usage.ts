/** 调用类型 */
export type CallType = 'ai' | 'versions' | 'storage' | 'announcements'

/** 接口调用记录 */
export interface CallLog {
  id: number
  created_at: string
  site_url: string
  version: string
  client_key: string
  call_type: CallType
}

/** 调用记录筛选 */
export interface UsageFilter {
  site?: string
  call_type?: string
  client_key?: string
}