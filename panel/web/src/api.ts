import type {
  Announcement,
  AppSettings,
  CallLog,
  PageQuery,
  PageResult,
  Registration,
  RegistrationUpdatePayload,
  Version,
  VersionRow,
  VersionUpdatePayload,
} from '@/types'

/** 带 HTTP 状态码的接口错误，message 可直接展示给用户 */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** 从任意错误中提取可展示的用户文案 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return '未知错误'
}

/** 统一请求入口：补默认请求头、解析 JSON，失败时抛 ApiError */
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(path, { ...init, headers })
  } catch {
    throw new ApiError(0, '网络请求失败，请检查服务是否可用')
  }

  const text = await response.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      throw new ApiError(response.status, '响应格式异常，请确认接口地址是否正确')
    }
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null && 'error' in data
        ? String((data as { error?: unknown }).error)
        : `请求失败（${response.status}）`
    throw new ApiError(response.status, message)
  }

  return data as T
}

/** GET / POST / PUT / DELETE 快捷方法，body 自动序列化为 JSON */
export const get = <T>(path: string): Promise<T> => request<T>(path)

export const post = <T>(path: string, body?: unknown): Promise<T> =>
  request<T>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  })

export const put = <T>(path: string, body: unknown): Promise<T> =>
  request<T>(path, { method: 'PUT', body: JSON.stringify(body) })

export const del = <T>(path: string): Promise<T> => request<T>(path, { method: 'DELETE' })

/** 后端 enabled 为 0/1，归一化为前端使用的 boolean */
function normalize(row: VersionRow): Version {
  return { ...row, enabled: row.enabled === 1 || (row.enabled as unknown) === true }
}

/** 构造分页查询串 */
function pageParams({ limit, offset }: { limit: number; offset: number }): string {
  return new URLSearchParams({ limit: String(limit), offset: String(offset) }).toString()
}

/** 版本列表（管理端，分页，含未推送版本） */
export async function listVersions(query: PageQuery = {}): Promise<PageResult<Version>> {
  const { limit = 20, offset = 0 } = query
  const data = await get<PageResult<VersionRow>>(`/admin/versions?${pageParams({ limit, offset })}`)
  return { ...data, items: (data.items || []).map(normalize) }
}

/** 从 GitHub Releases 同步新版本，返回新增数量 */
export function syncVersions(): Promise<{ success: boolean; count: number }> {
  return post<{ success: boolean; count: number }>('/admin/versions/sync')
}

/** 更新版本的日期、更新内容或推送状态 */
export function updateVersion(
  version: string,
  payload: VersionUpdatePayload
): Promise<{ success: boolean }> {
  return put<{ success: boolean }>(`/admin/versions/${encodeURIComponent(version)}`, payload)
}

/** 删除版本 */
export function deleteVersion(version: string): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(`/admin/versions/${encodeURIComponent(version)}`)
}

/** 公告列表（管理端，分页，含已过期公告） */
export async function listAnnouncements(query: PageQuery = {}): Promise<PageResult<Announcement>> {
  const { limit = 20, offset = 0 } = query
  const data = await get<PageResult<Announcement>>(
    `/admin/announcements?${pageParams({ limit, offset })}`
  )
  return { ...data, items: data.items || [] }
}

export interface AnnouncementPayload {
  title: string
  content: string
  link?: string
}

/** 发布公告 */
export function createAnnouncement(payload: AnnouncementPayload): Promise<{ success: boolean }> {
  return post<{ success: boolean }>('/admin/announcements', payload)
}

/** 删除公告 */
export function deleteAnnouncement(id: number): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(`/admin/announcements/${id}`)
}

/** 部署列表（管理端，分页） */
export async function listRegistrations(query: PageQuery = {}): Promise<PageResult<Registration>> {
  const { limit = 20, offset = 0 } = query
  const data = await get<PageResult<Registration>>(
    `/admin/registrations?${pageParams({ limit, offset })}`
  )
  return { ...data, items: data.items || [] }
}

/** 按 ID 查询单个部署详情 */
export function getRegistration(id: number): Promise<Registration> {
  return get<Registration>(`/admin/registrations/${id}`)
}

/** 更新封禁状态与备注 */
export function updateRegistration(
  id: number,
  payload: RegistrationUpdatePayload
): Promise<{ status: string }> {
  return put<{ status: string }>(`/admin/registrations/${id}`, payload)
}

/** 读取系统设置，后端保证各字段为字符串 */
export async function getSettings(): Promise<AppSettings> {
  const data = await get<{ settings: AppSettings }>('/admin/settings')
  return data.settings
}

/** 保存系统设置，空字符串表示清空对应项 */
export function saveSettings(payload: AppSettings): Promise<{ success: boolean }> {
  return put<{ success: boolean }>('/admin/settings', payload)
}

/** 分页查询接口调用记录 */
export async function listUsage(query: PageQuery = {}): Promise<PageResult<CallLog>> {
  const { limit = 50, offset = 0 } = query
  return get<PageResult<CallLog>>(`/admin/usage?${pageParams({ limit, offset })}`)
}
