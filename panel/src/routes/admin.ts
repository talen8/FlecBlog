import { Hono } from 'hono'
import type { CreateAnnouncementRequest } from '../types/announcements'
import type { AppEnv } from '../types/common'
import type { PatchRegistrationRequest } from '../types/registrations'
import type { Settings } from '../types/settings'
import type { PatchVersionRequest } from '../types/versions'
import { ApiError, parsePage } from '../utils'
import { findById, listRegistrations, updateRegistration } from '../services/registrations'
import {
  deleteVersion,
  listVersions,
  syncGitHubReleases,
  updateVersion,
} from '../services/versions'
import { createAnnouncement, deleteAnnouncement, listAnnouncements } from '../services/announcements'
import { deleteFile, listFiles } from '../services/files'
import { getSettings, saveSettings } from '../services/settings'
import { listUsage } from '../services/usage'

/** 管理端接口 /admin */
const admin = new Hono<AppEnv>()

/** GET /admin/versions 版本列表 */
admin.get('/versions', async (c) => {
  return c.json(await listVersions(c.env, parsePage(c)))
})

/** POST /admin/versions/sync 同步版本 */
admin.post('/versions/sync', async (c) => {
  const result = await syncGitHubReleases(c.env)
  if (!result.success) return c.json({ error: result.error }, 500)
  return c.json({ success: true, count: result.count })
})

/** PUT /admin/versions/:version 更新版本 */
admin.put('/versions/:version{.+}', async (c) => {
  const body = await c.req.json<PatchVersionRequest>()
  await updateVersion(c.env, c.req.param('version'), body)
  return c.json({ success: true })
})

/** DELETE /admin/versions/:version 删除版本 */
admin.delete('/versions/:version{.+}', async (c) => {
  await deleteVersion(c.env, c.req.param('version'))
  return c.json({ success: true })
})

/** GET /admin/announcements 公告列表 */
admin.get('/announcements', async (c) => {
  return c.json(await listAnnouncements(c.env, parsePage(c)))
})

/** POST /admin/announcements 发布公告 */
admin.post('/announcements', async (c) => {
  const body = await c.req.json<CreateAnnouncementRequest>()
  if (!body.title || !body.content) throw new ApiError(400, 'Missing fields')
  await createAnnouncement(c.env, body)
  return c.json({ success: true })
})

/** DELETE /admin/announcements/:id 删除公告 */
admin.delete('/announcements/:id', async (c) => {
  await deleteAnnouncement(c.env, c.req.param('id'))
  return c.json({ success: true })
})

/** GET /admin/registrations 部署列表 */
admin.get('/registrations', async (c) => {
  return c.json(
    await listRegistrations(c.env, parsePage(c), {
      version: c.req.query('version')?.trim() || undefined,
      banned: c.req.query('banned') || undefined,
      site: c.req.query('site')?.trim() || undefined,
    })
  )
})

/** GET /admin/registrations/:id 部署详情 */
admin.get('/registrations/:id', async (c) => {
  const registration = await findById(c.env, c.req.param('id'))
  if (!registration) throw new ApiError(404, 'Not found')
  return c.json(registration)
})

/** PUT /admin/registrations/:id 更新部署 */
admin.put('/registrations/:id', async (c) => {
  const body = await c.req.json<PatchRegistrationRequest>()
  await updateRegistration(c.env, c.req.param('id'), body)
  return c.json({ success: true })
})

/** GET /admin/files 文件列表 */
admin.get('/files', async (c) => {
  return c.json(
    await listFiles(c.env, parsePage(c), {
      keyword: c.req.query('keyword')?.trim() || undefined,
      mime_type: c.req.query('mime_type')?.trim() || undefined,
      site: c.req.query('site')?.trim() || undefined,
    })
  )
})

/** DELETE /admin/files/:id 删除文件 */
admin.delete('/files/:id', async (c) => {
  await deleteFile(c.env, c.req.param('id'))
  return c.json({ success: true })
})

/** GET /admin/settings 读取设置 */
admin.get('/settings', async (c) => c.json({ settings: await getSettings(c.env) }))

/** PUT /admin/settings 保存设置 */
admin.put('/settings', async (c) => {
  await saveSettings(c.env, await c.req.json<Partial<Settings>>())
  return c.json({ success: true })
})

/** GET /admin/usage 调用记录列表 */
admin.get('/usage', async (c) => {
  return c.json(
    await listUsage(c.env, parsePage(c), {
      site: c.req.query('site')?.trim() || undefined,
      call_type: c.req.query('call_type') || undefined,
    })
  )
})

export default admin