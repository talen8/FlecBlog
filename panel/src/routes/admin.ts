import { Hono } from 'hono'
import type { AppEnv, PanelSettings, VersionPatch } from '../types'
import { ApiError } from '../utils'
import { findById, listRegistrations, updateRegistration } from '../services/registrations'
import {
  deleteVersion,
  listVersions,
  syncGitHubReleases,
  updateVersion,
} from '../services/versions'
import { createAnnouncement, deleteAnnouncement, listAnnouncements } from '../services/announcements'
import { getSettings, saveSettings } from '../services/settings'
import { listUsage } from '../services/usage'

/** 解析每页条数，非法值回退默认值并限制上限 */
function parseLimit(value: string | undefined): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed >= 1 ? Math.min(parsed, 100) : 50
}

/** 解析分页偏移，非法值回退到第一页 */
function parseOffset(value: string | undefined): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : 0
}

/** 版本管理接口：GET/POST/PUT/DELETE /admin/versions */
const versionsAdmin = new Hono<AppEnv>()

versionsAdmin.get('/', async (c) => {
  const limit = parseLimit(c.req.query('limit'))
  const offset = parseOffset(c.req.query('offset'))
  return c.json(await listVersions(c.env, { limit, offset }))
})

versionsAdmin.post('/sync', async (c) => {
  const result = await syncGitHubReleases(c.env)
  if (!result.success) return c.json({ error: result.error }, 500)
  return c.json({ success: true, count: result.count })
})

versionsAdmin.put('/:version{.+}', async (c) => {
  const body = await c.req.json<VersionPatch>()
  await updateVersion(c.env, c.req.param('version'), body)
  return c.json({ success: true })
})

versionsAdmin.delete('/:version{.+}', async (c) => {
  await deleteVersion(c.env, c.req.param('version'))
  return c.json({ success: true })
})

/** 公告管理接口：GET/POST/DELETE /admin/announcements */
const announcementsAdmin = new Hono<AppEnv>()

announcementsAdmin.get('/', async (c) => {
  const limit = parseLimit(c.req.query('limit'))
  const offset = parseOffset(c.req.query('offset'))
  return c.json(await listAnnouncements(c.env, { limit, offset }))
})

announcementsAdmin.post('/', async (c) => {
  const body = await c.req.json<{ title?: string; content?: string; link?: string }>()
  if (!body.title || !body.content) throw new ApiError(400, 'Missing fields')
  await createAnnouncement(c.env, {
    title: body.title,
    content: body.content,
    link: body.link,
  })
  return c.json({ success: true })
})

announcementsAdmin.delete('/:id', async (c) => {
  await deleteAnnouncement(c.env, c.req.param('id'))
  return c.json({ success: true })
})

/** 注册管理接口：GET/PUT /admin/registrations */
const registrationsAdmin = new Hono<AppEnv>()

registrationsAdmin.get('/', async (c) => {
  const limit = parseLimit(c.req.query('limit'))
  const offset = parseOffset(c.req.query('offset'))
  return c.json(await listRegistrations(c.env, { limit, offset }))
})

registrationsAdmin.get('/:id', async (c) => {
  const registration = await findById(c.env, c.req.param('id'))
  if (!registration) throw new ApiError(404, 'Not found')
  return c.json(registration)
})

registrationsAdmin.put('/:id', async (c) => {
  const body = await c.req.json<{ banned?: number; remark?: string }>()
  await updateRegistration(c.env, c.req.param('id'), body)
  return c.json({ status: 'ok' })
})

/** 配置管理接口：GET/PUT /admin/settings */
const settingsAdmin = new Hono<AppEnv>()

settingsAdmin.get('/', async (c) => c.json({ settings: await getSettings(c.env) }))

settingsAdmin.put('/', async (c) => {
  await saveSettings(c.env, await c.req.json<Partial<PanelSettings>>())
  return c.json({ success: true })
})

/** 使用记录管理接口 */
const usageAdmin = new Hono<AppEnv>()

usageAdmin.get('/', async (c) => {
  const limit = parseLimit(c.req.query('limit'))
  const offset = parseOffset(c.req.query('offset'))
  return c.json(await listUsage(c.env, { limit, offset }))
})

/** 管理端接口总入口，挂载于 /admin */
const admin = new Hono<AppEnv>()

admin.route('/versions', versionsAdmin)
admin.route('/announcements', announcementsAdmin)
admin.route('/registrations', registrationsAdmin)
admin.route('/settings', settingsAdmin)
admin.route('/usage', usageAdmin)

export default admin
