import type { Announcement, CreateAnnouncementRequest } from '@/types/announcements'
import type { PageQuery, PageResult } from '@/types/common'
import type { FileItem } from '@/types/files'
import type { PatchRegistrationRequest, RegistrationResponse } from '@/types/registrations'
import type { Settings } from '@/types/settings'
import type { CallLog } from '@/types/usage'
import type { PatchVersionRequest, Version } from '@/types/versions'

/** 接口错误 */
class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** 提取错误文案 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return '未知错误'
}

/** 请求入口 */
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
    if (response.status === 401) {
      const skip = path.startsWith('/auth/') || window.location.pathname.startsWith('/login')
      if (!skip) window.location.replace('/login')
    }

    const message =
      typeof data === 'object' && data !== null && 'error' in data
        ? String((data as { error?: unknown }).error)
        : `请求失败（${response.status}）`
    throw new ApiError(response.status, message)
  }

  return data as T
}

/** 快捷方法 */
const get = <T>(path: string): Promise<T> => request<T>(path)

const post = <T>(path: string, body?: unknown): Promise<T> =>
  request<T>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  })

const put = <T>(path: string, body: unknown): Promise<T> =>
  request<T>(path, { method: 'PUT', body: JSON.stringify(body) })

const del = <T>(path: string): Promise<T> => request<T>(path, { method: 'DELETE' })

/** POST /auth/login 登录 */
export function login(username: string, password: string): Promise<{ username: string }> {
  return post('/auth/login', { username, password })
}

/** POST /auth/logout 退出登录 */
export function logout(): Promise<{ success: boolean }> {
  return post('/auth/logout')
}

/** GET /auth/me 当前登录用户 */
export function fetchMe(): Promise<{ username: string }> {
  return get('/auth/me')
}

/** 分页查询串 */
function pageParams({ limit = 20, offset = 0, sortBy, sortOrder }: PageQuery): string {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
  if (sortBy) params.set('sortBy', sortBy)
  if (sortOrder) params.set('sortOrder', sortOrder)
  return params.toString()
}

/** GET /admin/versions 版本列表 */
export async function listVersions(query: PageQuery = {}): Promise<PageResult<Version>> {
  const { limit = 20, offset = 0 } = query
  return get<PageResult<Version>>(`/admin/versions?${pageParams({ limit, offset })}`)
}

/** POST /admin/versions/sync 同步版本 */
export function syncVersions(): Promise<{ success: boolean; count: number }> {
  return post<{ success: boolean; count: number }>('/admin/versions/sync')
}

/** PUT /admin/versions/:version 更新版本 */
export function updateVersion(
  version: string,
  payload: PatchVersionRequest
): Promise<{ success: boolean }> {
  return put<{ success: boolean }>(`/admin/versions/${encodeURIComponent(version)}`, payload)
}

/** DELETE /admin/versions/:version 删除版本 */
export function deleteVersion(version: string): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(`/admin/versions/${encodeURIComponent(version)}`)
}

/** GET /admin/announcements 公告列表 */
export function listAnnouncements(query: PageQuery = {}): Promise<PageResult<Announcement>> {
  const { limit = 20, offset = 0 } = query
  return get<PageResult<Announcement>>(`/admin/announcements?${pageParams({ limit, offset })}`)
}

/** POST /admin/announcements 发布公告 */
export function createAnnouncement(payload: CreateAnnouncementRequest): Promise<{ success: boolean }> {
  return post<{ success: boolean }>('/admin/announcements', payload)
}

/** DELETE /admin/announcements/:id 删除公告 */
export function deleteAnnouncement(id: number): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(`/admin/announcements/${id}`)
}

/** GET /admin/registrations 部署列表 */
export function listRegistrations(
  query: PageQuery = {},
  filter: { version?: string; banned?: string; site?: string } = {}
): Promise<PageResult<RegistrationResponse>> {
  const { limit = 20, offset = 0, sortBy, sortOrder } = query
  const params = new URLSearchParams(pageParams({ limit, offset, sortBy, sortOrder }))
  if (filter.version) params.set('version', filter.version)
  if (filter.banned) params.set('banned', filter.banned)
  if (filter.site) params.set('site', filter.site)
  return get<PageResult<RegistrationResponse>>(`/admin/registrations?${params.toString()}`)
}

/** GET /admin/registrations/:id 部署详情 */
export function getRegistration(id: number): Promise<RegistrationResponse> {
  return get<RegistrationResponse>(`/admin/registrations/${id}`)
}

/** PUT /admin/registrations/:id 更新部署 */
export function updateRegistration(
  id: number,
  payload: PatchRegistrationRequest
): Promise<{ success: boolean }> {
  return put<{ success: boolean }>(`/admin/registrations/${id}`, payload)
}

/** GET /admin/settings 读取设置 */
export async function getSettings(): Promise<Settings> {
  const data = await get<{ settings: Settings }>('/admin/settings')
  return data.settings
}

/** PUT /admin/settings 保存设置 */
export function saveSettings(payload: Settings): Promise<{ success: boolean }> {
  return put<{ success: boolean }>('/admin/settings', payload)
}

/** GET /admin/files 文件列表 */
export function listFiles(
  query: PageQuery = {},
  filter: { keyword?: string; mime_type?: string; site?: string } = {}
): Promise<PageResult<FileItem>> {
  const { limit = 50, offset = 0 } = query
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
  if (filter.keyword) params.set('keyword', filter.keyword)
  if (filter.mime_type) params.set('mime_type', filter.mime_type)
  if (filter.site) params.set('site', filter.site)
  return get<PageResult<FileItem>>(`/admin/files?${params.toString()}`)
}

/** DELETE /admin/files/:id 删除文件 */
export function deleteFile(id: string): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(`/admin/files/${encodeURIComponent(id)}`)
}

/** GET /admin/usage 调用记录列表 */
export async function listUsage(
  query: PageQuery = {},
  filter: { site?: string; call_type?: string } = {}
): Promise<PageResult<CallLog>> {
  const { limit = 50, offset = 0 } = query
  const params = new URLSearchParams(pageParams({ limit, offset }))
  if (filter.site) params.set('site', filter.site)
  if (filter.call_type) params.set('call_type', filter.call_type)
  return get<PageResult<CallLog>>(`/admin/usage?${params.toString()}`)
}
