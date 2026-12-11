<template>
  <section class="page-container">
    <header class="page-header">
      <h1>部署管理</h1>
    </header>

    <t-table
      class="page-table"
      height="calc(100% - 64px)"
      :columns="columns"
      :data="rows"
      :loading="loading"
      row-key="id"
      empty="暂无部署"
      table-layout="fixed"
      :pagination="pagination"
      @page-change="onPageChange"
    >
      <template #site_url="{ row }">
        <span :title="row.site_url">{{ displaySite(row.site_url) }}</span>
      </template>
      <template #first_seen_at="{ row }">
        {{ formatShanghaiTime(row.first_seen_at) }}
      </template>
      <template #last_seen_at="{ row }">
        {{ formatShanghaiTime(row.last_seen_at) }}
      </template>
      <template #remark="{ row }">
        <span>{{ row.remark || '—' }}</span>
      </template>
      <template #operations="{ row }">
        <div class="row-actions">
          <t-button
            size="small"
            variant="text"
            @click="openDetail(row.id)"
          >
            查看
          </t-button>
          <t-button
            size="small"
            variant="text"
            @click="openEdit(row.id)"
          >
            编辑
          </t-button>
        </div>
      </template>
    </t-table>

    <t-drawer v-model:visible="detailVisible" placement="right" size="640px" header="部署详情" :footer="false">
      <t-loading :loading="detailLoading" size="small">
        <div v-if="detail" class="detail-body">
          <t-descriptions bordered :column="2" :items="detailItems" />

          <section class="detail-section">
            <h3 class="detail-title">域名更换历史</h3>
            <t-table
              :columns="historyColumns"
              :data="historyRows"
              row-key="key"
              size="small"
              empty="暂无历史记录"
              table-layout="fixed"
            >
              <template #first_seen="{ row }">
                {{ formatShanghaiTime(row.first_seen) }}
              </template>
              <template #last_seen="{ row }">
                {{ formatShanghaiTime(row.last_seen) }}
              </template>
            </t-table>
          </section>
        </div>
      </t-loading>
    </t-drawer>

    <t-dialog
      v-model:visible="editVisible"
      header="编辑部署"
      :confirm-loading="saving"
      destroy-on-close
      @confirm="onSave"
      @cancel="editVisible = false"
    >
      <t-form :data="editForm" label-align="top">
        <t-form-item label="状态" name="banned">
          <t-select v-model="editForm.banned" :options="banOptions" />
        </t-form-item>
        <t-form-item label="备注" name="remark">
          <t-textarea v-model="editForm.remark" :autosize="{ minRows: 3, maxRows: 8 }" />
        </t-form-item>
      </t-form>
    </t-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import type { PrimaryTableCol, SelectOption } from 'tdesign-vue-next'
import { getRegistration, listRegistrations, updateRegistration } from '@/api'
import { notifyError, notifySuccess, runWithFlag, usePagedRows } from '@/composables'
import type { BanStatus, Registration, SiteUrlHistoryEntry } from '@/types'
import { formatShanghaiTime } from '@/utils'

defineOptions({ name: 'RegistrationsView' })

interface RegistrationRow extends Registration {
  historyCount: number
}

interface HistoryRow extends SiteUrlHistoryEntry {
  key: string
}

const { rows: registrations, loading, pagination, load, onPageChange } =
  usePagedRows<Registration>((query) => listRegistrations(query))

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<Registration | null>(null)

const editVisible = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)
const editForm = reactive<{ banned: BanStatus; remark: string }>({ banned: 0, remark: '' })

const banOptions: SelectOption[] = [
  { label: '正常', value: 0 },
  { label: '封禁', value: 1 },
  { label: '已解封', value: 2 },
]

function parseJson<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

/** 列表中的站点展示：去掉协议与 API 路径后缀 */
function displaySite(url: string): string {
  if (!url) return '—'
  return url.replace(/^https?:\/\//, '').replace(/\/api\/v\d+.*$/, '')
}

function banLabel(status: BanStatus): string {
  return banOptions.find((option) => 'value' in option && option.value === status)?.label ?? '正常'
}

const rows = computed<RegistrationRow[]>(() =>
  registrations.value.map((item) => ({
    ...item,
    historyCount: parseJson<SiteUrlHistoryEntry[]>(item.site_url_history, []).length,
  }))
)
const columns: PrimaryTableCol[] = [
  { colKey: 'site_url', title: '当前站点', width: 150, ellipsis: true },
  { colKey: 'version', title: '版本', width: 80 },
  { colKey: 'first_seen_at', title: '首次上线', width: 155 },
  { colKey: 'last_seen_at', title: '最后活跃', width: 155 },
  { colKey: 'historyCount', title: '历史域名', width: 70 },
  { colKey: 'remark', title: '备注', width: 100, ellipsis: true },
  { colKey: 'operations', title: '操作', width: 110, fixed: 'right' },
]

const historyColumns: PrimaryTableCol[] = [
  { colKey: 'url', title: '域名', ellipsis: true },
  { colKey: 'first_seen', title: '首次出现', width: 150 },
  { colKey: 'last_seen', title: '最后出现', width: 150 },
]

const detailItems = computed(() => {
  const item = detail.value
  if (!item) return []
  return [
    { label: 'client_key', content: item.client_key || '—' },
    { label: '当前站点', content: item.site_url || '—' },
    { label: '版本', content: item.version || '—' },
    { label: '首次上线', content: formatShanghaiTime(item.first_seen_at) },
    { label: '最后活跃', content: formatShanghaiTime(item.last_seen_at) },
    { label: '状态', content: banLabel(item.banned) },
    { label: '备注', content: item.remark || '—' },
  ]
})

/** 详情中的历史域名：当前域名置顶，历史记录按时间追加 */
const historyRows = computed<HistoryRow[]>(() => {
  const item = detail.value
  if (!item) return []
  const result: HistoryRow[] = []
  if (item.site_url) {
    result.push({
      key: 'current',
      url: item.site_url,
      first_seen: item.first_seen_at,
      last_seen: '至今',
    })
  }
  parseJson<SiteUrlHistoryEntry[]>(item.site_url_history, []).forEach((entry, index) => {
    result.push({ ...entry, key: `history-${index}` })
  })
  return result
})

async function openDetail(id: number) {
  detail.value = null
  detailVisible.value = true
  detailLoading.value = true
  try {
    detail.value = await getRegistration(id)
  } catch (error) {
    detailVisible.value = false
    notifyError(error)
  } finally {
    detailLoading.value = false
  }
}

async function openEdit(id: number) {
  try {
    const item = await getRegistration(id)
    editingId.value = item.id
    editForm.banned = item.banned
    editForm.remark = item.remark || ''
    editVisible.value = true
  } catch (error) {
    notifyError(error)
  }
}

async function onSave() {
  const id = editingId.value
  if (!id) return
  await runWithFlag(saving, async () => {
    await updateRegistration(id, {
      banned: editForm.banned,
      remark: editForm.remark,
    })
    editVisible.value = false
    notifySuccess('部署信息已保存')
    await load()
  })
}

onMounted(load)
</script>

<style scoped>
.detail-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
}

.detail-section {
  display: flex;
  flex-direction: column;
}
</style>
