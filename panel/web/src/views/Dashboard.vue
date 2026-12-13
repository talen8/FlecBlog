<template>
  <section class="page-container">
    <header class="page-header">
      <h1>仪表盘</h1>
    </header>

    <div class="stat-grid">
      <t-card v-for="stat in stats" :key="stat.title" :bordered="false">
        <t-statistic :title="stat.title" :value="stat.value" :loading="loading" />
      </t-card>
    </div>

    <t-alert v-if="loadFailed" theme="error" message="数据加载失败，请稍后重试">
      <template #operation>
        <t-button size="small" @click="load">重试</t-button>
      </template>
    </t-alert>

    <section class="preview-card">
      <header class="preview-card__header">
        <h2>最新版本</h2>
        <t-button size="small" variant="outline" @click="router.push('/versions')">查看全部</t-button>
      </header>
      <t-table
        :columns="versionColumns"
        :data="recentVersions"
        :loading="loading"
        row-key="version"
        empty="暂无版本"
      >
        <template #version="{ row }">
          {{ row.version }}
        </template>
        <template #enabled="{ row }">
          <t-tag :theme="row.enabled ? 'success' : 'default'" variant="light">
            {{ row.enabled ? '已推送' : '未推送' }}
          </t-tag>
        </template>
      </t-table>
    </section>

    <section class="preview-card">
      <header class="preview-card__header">
        <h2>最新公告</h2>
        <t-button size="small" variant="outline" @click="router.push('/announcements')">
          查看全部
        </t-button>
      </header>
      <t-table
        :columns="announcementColumns"
        :data="recentAnnouncements"
        :loading="loading"
        row-key="id"
        empty="暂无公告"
      >
        <template #content="{ row }">
          <span class="ellipsis-cell">{{ row.content }}</span>
        </template>
        <template #created_at="{ row }">
          {{ formatShanghaiTime(row.created_at) }}
        </template>
      </t-table>
    </section>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { PrimaryTableCol } from 'tdesign-vue-next'
import { listAnnouncements, listRegistrations, listUsage, listVersions } from '@/api'
import { notifyError } from '@/composables'
import type { Announcement } from '@/types/announcements'
import type { Version } from '@/types/versions'
import { formatShanghaiTime } from '@/utils'

defineOptions({ name: 'DashboardView' })

const router = useRouter()

const recentVersions = ref<Version[]>([])
const recentAnnouncements = ref<Announcement[]>([])
const versionCount = ref(0)
const announcementCount = ref(0)
const instanceCount = ref(0)
const usageCount = ref(0)
const loading = ref(true)
const loadFailed = ref(false)

const stats = computed(() => [
  { title: '版本', value: versionCount.value },
  { title: '公告', value: announcementCount.value },
  { title: '实例', value: instanceCount.value },
  { title: '使用', value: usageCount.value },
])

const versionColumns: PrimaryTableCol[] = [
  { colKey: 'version', title: '版本', width: 140 },
  { colKey: 'date', title: '日期', width: 130 },
  { colKey: 'enabled', title: '状态', width: 110 },
]

const announcementColumns: PrimaryTableCol[] = [
  { colKey: 'title', title: '标题', width: 200 },
  { colKey: 'content', title: '内容', ellipsis: true },
  { colKey: 'created_at', title: '时间', width: 180 },
]

async function load() {
  loading.value = true
  loadFailed.value = false
  try {
    const [versions, announcements, registrations, usage] = await Promise.all([
      listVersions({ limit: 5, offset: 0 }),
      listAnnouncements({ limit: 3, offset: 0 }),
      listRegistrations({ limit: 1, offset: 0 }),
      listUsage({ limit: 1 }),
    ])
    recentVersions.value = versions.items
    versionCount.value = versions.total
    recentAnnouncements.value = announcements.items
    announcementCount.value = announcements.total
    instanceCount.value = registrations.total
    usageCount.value = usage.total
  } catch (error) {
    loadFailed.value = true
    notifyError(error)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.preview-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--td-bg-color-container);
  border-radius: var(--td-radius-medium);
}

.preview-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.preview-card__header h2 {
  margin: 0;
  font-size: 15px;
}

.ellipsis-cell {
  max-width: 420px;
}
</style>