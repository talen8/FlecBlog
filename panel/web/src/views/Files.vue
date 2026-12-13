<template>
  <section class="page-container">
    <header class="page-header">
      <h1>文件管理</h1>
    </header>

    <t-table
      class="page-table"
      height="calc(100% - 64px)"
      :columns="columns"
      :data="rows"
      :loading="loading"
      row-key="id"
      empty="暂无文件"
      table-layout="fixed"
      :pagination="pagination"
      @filter-change="onFilterChange"
      @page-change="onPageChange"
    >
      <template #size="{ row }">
        {{ formatSize(row.size) }}
      </template>
      <template #created_at="{ row }">
        {{ formatShanghaiTime(row.created_at) }}
      </template>
      <template #site_url="{ row }">
        <span :title="row.site_url">{{ displaySite(row.site_url) }}</span>
      </template>
      <template #url="{ row }">
        <t-link :href="row.url" target="_blank" rel="noopener noreferrer">
          {{ row.url }}
        </t-link>
      </template>
      <template #operations="{ row }">
        <t-button size="small" variant="text" theme="primary" @click="onCopy(row.url)">
          复制链接
        </t-button>
        <t-popconfirm
          theme="danger"
          :content="`确定删除「${row.file_name}」？`"
          @confirm="onDelete(row.id)"
        >
          <t-button size="small" variant="text" theme="danger">删除</t-button>
        </t-popconfirm>
      </template>
    </t-table>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import type { PrimaryTableCol } from 'tdesign-vue-next'
import { deleteFile, listFiles } from '@/api'
import { notifyError, notifySuccess, usePagedRows } from '@/composables'
import type { FileItem } from '@/types/files'
import { formatShanghaiTime } from '@/utils'

defineOptions({ name: 'FilesView' })

const { rows, loading, pagination, load, reload, onPageChange } = usePagedRows<FileItem>(
  (query) => listFiles(query, filters),
  { pageSize: 50 }
)
const filters = { mime_type: '', site: '' }

/** 服务端筛选 */
function onFilterChange(value: Record<string, unknown>) {
  filters.mime_type = String(value.mime_type ?? '')
  filters.site = String(value.site_url ?? '')
  reload()
}

const columns: PrimaryTableCol[] = [
  { colKey: 'file_name', title: '文件名', width: 280, ellipsis: true },
  { colKey: 'mime_type', title: '类型', width: 180, ellipsis: true, filter: { type: 'input' } },
  { colKey: 'site_url', title: '站点', width: 200, ellipsis: true, filter: { type: 'input' } },
  { colKey: 'size', title: '大小', width: 110 },
  { colKey: 'created_at', title: '上传时间', width: 180 },
  { colKey: 'url', title: '访问地址', ellipsis: true },
  { colKey: 'operations', title: '操作', width: 160, fixed: 'right' },
]

/** 站点展示 */
function displaySite(url: string): string {
  if (!url) return '—'
  return url.replace(/^https?:\/\//, '').replace(/\/api\/v\d+.*$/, '')
}

/** 格式化文件大小 */
function formatSize(size: number): string {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(2)} MB`
}

/** 复制公开链接 */
async function onCopy(url: string) {
  try {
    await navigator.clipboard.writeText(url)
    notifySuccess('链接已复制')
  } catch {
    notifyError('复制失败，请手动复制')
  }
}

/** 删除文件索引 */
async function onDelete(id: string) {
  try {
    await deleteFile(id)
    notifySuccess('文件已删除')
    await load()
  } catch (error) {
    notifyError(error)
  }
}

onMounted(load)
</script>
