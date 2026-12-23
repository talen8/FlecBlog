<template>
  <section class="page-container">
    <header class="page-header">
      <h1>部署管理</h1>
    </header>

    <t-table
      class="page-table"
      height="calc(100% - 64px)"
      :columns="columns"
      :data="registrations"
      :loading="loading"
      row-key="id"
      empty="暂无部署"
      table-layout="fixed"
      :pagination="pagination"
      @filter-change="onFilterChange"
      @sort-change="onSortChange"
      @page-change="onPageChange"
    >
      <template #site_url="{ row }">
        <span :title="row.site_url">{{ displaySite(row.site_url) }}</span>
      </template>
      <template #version="{ row }">
        {{ row.version || '—' }}
      </template>
      <template #first_seen_at="{ row }">
        {{ formatShanghaiTime(row.first_seen_at) }}
      </template>
      <template #last_seen_at="{ row }">
        {{ formatShanghaiTime(row.last_seen_at) }}
      </template>
      <template #banned="{ row }">
        <t-tag
          :theme="row.banned === 1 ? 'danger' : 'success'"
          variant="light"
        >
          {{ banLabel(row.banned) }}
        </t-tag>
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

    <t-drawer v-model:visible="detailVisible" placement="right" size="960px" header="部署详情" :footer="false">
      <t-loading :loading="detailLoading" size="small">
        <div v-if="detail" class="detail-body">
          <dl class="detail-grid">
            <div v-for="item in detailItems" :key="item.label" class="detail-item">
              <dt class="detail-label">{{ item.label }}</dt>
              <dd class="detail-value">{{ item.content }}</dd>
            </div>
          </dl>

          <section class="detail-section">
            <h3 class="detail-title">使用记录</h3>
            <t-table
              :columns="callLogColumns"
              :data="recentCalls"
              :loading="callsLoading"
              row-key="id"
              size="small"
              empty="暂无记录"
              table-layout="fixed"
              :pagination="callPagination"
              @page-change="onCallPageChange"
            >
              <template #created_at="{ row }">
                {{ formatShanghaiTime(row.created_at) }}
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
          <t-select
            v-model="editForm.banned"
            :options="[{ label: '正常', value: 0 }, { label: '封禁', value: 1 }]"
          />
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
import type { PrimaryTableCol } from 'tdesign-vue-next'
import { getRegistration, listRegistrations, listUsage, updateRegistration } from '@/api'
import { notifyError, notifySuccess, runWithFlag, usePagedRows } from '@/composables'
import type { BanStatus, RegistrationResponse } from '@/types/registrations'
import type { CallLog } from '@/types/usage'
import { formatShanghaiTime } from '@/utils'

defineOptions({ name: 'RegistrationsView' })

interface SortInfo {
  sortBy: string
  descending: boolean
}

const { rows: registrations, loading, pagination, load, reload, onPageChange } =
  usePagedRows<RegistrationResponse>((query) => listRegistrations({ ...query, ...sort }, filters))

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<RegistrationResponse | null>(null)
const {
  rows: recentCalls,
  loading: callsLoading,
  pagination: callPagination,
  reload: reloadCalls,
  onPageChange: onCallPageChange,
} = usePagedRows<CallLog>(
  (query) =>
    detail.value?.client_key
      ? listUsage(query, { client_key: detail.value.client_key })
      : Promise.resolve({ items: [], total: 0, limit: 10, offset: 0 }),
  { pageSize: 10, showPageSize: false }
)
const callLogColumns: PrimaryTableCol[] = [
  { colKey: 'created_at', title: '时间', width: 220 },
  { colKey: 'call_type', title: '接口', width: 140 },
]
const sort: { sortBy: string; sortOrder: 'asc' | 'desc' } = {
  sortBy: 'last_seen_at',
  sortOrder: 'desc',
}
const filters = { version: '', banned: '', site: '' }

const editVisible = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)
const editForm = reactive<{ banned: 0 | 1; remark: string }>({ banned: 0, remark: '' })

/** 站点展示 */
function displaySite(url: string): string {
  if (!url) return '—'
  return url.replace(/^https?:\/\//, '')
}

function banLabel(status: BanStatus): string {
  return status === 1 ? '封禁' : '正常'
}

/** 服务端排序 */
function onSortChange(info: SortInfo | SortInfo[]) {
  const current = Array.isArray(info) ? info[0] : info
  if (!current) return
  sort.sortBy = current.sortBy
  sort.sortOrder = current.descending ? 'desc' : 'asc'
  reload()
}

/** 服务端筛选 */
function onFilterChange(value: Record<string, unknown>) {
  filters.version = String(value.version ?? '')
  filters.banned = String(value.banned ?? '')
  filters.site = String(value.site_url ?? '')
  reload()
}

const columns: PrimaryTableCol[] = [
  { colKey: 'site_url', title: '当前站点', ellipsis: true, filter: { type: 'input' } },
  { colKey: 'version', title: '版本', width: 100, filter: { type: 'input' } },
  {
    colKey: 'banned',
    title: '状态',
    width: 100,
    filter: {
      type: 'single',
      list: [
        { label: '正常', value: '0' },
        { label: '封禁', value: '1' },
      ],
      showConfirmAndReset: true,
    },
  },
  { colKey: 'first_seen_at', title: '首次上线', width: 220, sorter: true },
  { colKey: 'last_seen_at', title: '最后活跃', width: 220, sorter: true },
  { colKey: 'remark', title: '备注', width: 250, ellipsis: true },
  { colKey: 'operations', title: '操作', width: 160, fixed: 'right' },
]

const detailItems = computed(() => {
  const item = detail.value
  if (!item) return []
  return [
    { label: 'client_key', content: item.client_key || '—' },
    { label: '当前站点', content: item.site_url || '—' },
    { label: 'API 地址', content: item.api_url || '—' },
    { label: '版本', content: item.version || '—' },
    { label: '首次上线', content: formatShanghaiTime(item.first_seen_at) },
    { label: '最后活跃', content: formatShanghaiTime(item.last_seen_at) },
    { label: '状态', content: banLabel(item.banned) },
    { label: '备注', content: item.remark || '—' },
  ]
})

async function openDetail(id: number) {
  detail.value = null
  detailVisible.value = true
  detailLoading.value = true
  try {
    detail.value = await getRegistration(id)
    reloadCalls()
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
    editForm.banned = item.banned === 1 ? 1 : 0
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

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 24px;
  margin: 0;
}

.detail-item {
  min-width: 0;
}

.detail-label {
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--td-text-color-placeholder);
}

.detail-value {
  margin: 0;
  font-size: 14px;
  word-break: break-all;
}

.detail-section {
  display: flex;
  flex-direction: column;
}

.detail-title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
}
</style>
