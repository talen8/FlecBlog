<template>
  <section class="page-container">
    <header class="page-header">
      <h1>使用记录</h1>
    </header>

    <t-table
      class="page-table"
      height="calc(100% - 64px)"
      :columns="columns"
      :data="rows"
      :loading="loading"
      row-key="id"
      empty="暂无使用记录"
      table-layout="fixed"
      :pagination="pagination"
      @filter-change="onFilterChange"
      @page-change="onPageChange"
    >
      <template #created_at="{ row }">
        {{ formatShanghaiTime(row.created_at) }}
      </template>
      <template #site_url="{ row }">
        <span :title="row.site_url">{{ displaySite(row.site_url) }}</span>
      </template>
      <template #call_type="{ row }">
        {{ callTypeLabels[row.call_type as CallType] || row.call_type }}
      </template>
      <template #version="{ row }">
        {{ row.version || '—' }}
      </template>
    </t-table>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import type { PrimaryTableCol } from 'tdesign-vue-next'
import { listUsage } from '@/api'
import { usePagedRows } from '@/composables'
import type { CallLog, CallType } from '@/types/usage'
import { formatShanghaiTime } from '@/utils'

defineOptions({ name: 'UsageView' })

const { rows, loading, pagination, load, reload, onPageChange } = usePagedRows<CallLog>(
  (query) => listUsage(query, filters),
  { pageSize: 50 }
)
const filters = { site: '', call_type: '' }

/** 服务端筛选 */
function onFilterChange(value: Record<string, unknown>) {
  filters.site = String(value.site_url ?? '')
  filters.call_type = String(value.call_type ?? '')
  reload()
}

/** 站点展示 */
function displaySite(url: string): string {
  if (!url) return '—'
  return url.replace(/^https?:\/\//, '').replace(/\/api\/v\d+.*$/, '')
}

const callTypeLabels: Record<CallType, string> = {
  ai: '/api/ai',
  versions: '/api/versions',
  storage: '/api/storage',
  announcements: '/api/announcements',
}

const columns: PrimaryTableCol[] = [
  { colKey: 'site_url', title: '站点', width: 230, ellipsis: true, filter: { type: 'input' } },
  { colKey: 'created_at', title: '调用时间', width: 170 },
  {
    colKey: 'call_type',
    title: '接口',
    width: 120,
    filter: {
      type: 'single',
      list: Object.entries(callTypeLabels).map(([value, label]) => ({ value, label })),
      showConfirmAndReset: true,
    },
  },
  { colKey: 'version', title: '版本', width: 90 },
]

onMounted(load)
</script>
