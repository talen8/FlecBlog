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
      :disable-data-page="true"
      @page-change="onPageChange"
    >
      <template #created_at="{ row }">
        {{ formatShanghaiTime(row.created_at) }}
      </template>
      <template #site_url="{ row }">
        <span :title="row.site_url">{{ row.site_url }}</span>
      </template>
      <template #call_type="{ row }">
        {{ callTypeLabels[row.call_type as CallType] || row.call_type }}
      </template>
      <template #version="{ row }">
        {{ row.version || '—' }}
      </template>
      <template #client_key="{ row }">
        <span :title="row.client_key">{{ row.client_key }}</span>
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

const { rows, loading, pagination, load, onPageChange } = usePagedRows<CallLog>(
  (query) => listUsage(query),
  { pageSize: 50 }
)

const callTypeLabels: Record<CallType, string> = {
  ai: '/api/ai',
  versions: '/api/versions',
  storage: '/api/storage',
  announcements: '/api/announcements',
}

const columns: PrimaryTableCol[] = [
  { colKey: 'created_at', title: '调用时间', width: 170 },
  { colKey: 'site_url', title: '站点', width: 230, ellipsis: true },
  { colKey: 'call_type', title: '接口', width: 120 },
  { colKey: 'version', title: '版本', width: 90 },
  { colKey: 'client_key', title: '部署标识', width: 220, ellipsis: true },
]

onMounted(load)
</script>
