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
        <h2>最新部署</h2>
        <t-button size="small" variant="outline" @click="router.push('/registrations')">
          查看全部
        </t-button>
      </header>
      <t-table
        :columns="registrationColumns"
        :data="recentRegistrations"
        :loading="loading"
        row-key="id"
        empty="暂无部署"
      >
        <template #site_url="{ row }">
          <span :title="row.site_url">{{ row.site_url }}</span>
        </template>
        <template #banned="{ row }">
          <t-tag :theme="row.banned === 1 ? 'danger' : 'success'" variant="light">
            {{ row.banned === 1 ? '封禁' : '正常' }}
          </t-tag>
        </template>
        <template #last_seen_at="{ row }">
          {{ formatShanghaiTime(row.last_seen_at) }}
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
import type { RegistrationResponse } from '@/types/registrations'
import type { Version } from '@/types/versions'
import { formatShanghaiTime } from '@/utils'

defineOptions({ name: 'DashboardView' })

const router = useRouter()

const recentVersions = ref<Version[]>([])
const recentRegistrations = ref<RegistrationResponse[]>([])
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

const registrationColumns: PrimaryTableCol[] = [
  { colKey: 'site_url', title: '站点', ellipsis: true },
  { colKey: 'version', title: '版本', width: 100 },
  { colKey: 'banned', title: '状态', width: 100 },
  { colKey: 'last_seen_at', title: '最后活跃', width: 180 },
]

async function load() {
  loading.value = true
  loadFailed.value = false
  try {
    const [versions, announcements, registrations, usage] = await Promise.all([
      listVersions({ limit: 5, offset: 0 }),
      listAnnouncements({ limit: 1, offset: 0 }),
      listRegistrations({ limit: 4, offset: 0, sortBy: 'first_seen_at', sortOrder: 'desc' }),
      listUsage({ limit: 1 }),
    ])
    recentVersions.value = versions.items
    versionCount.value = versions.total
    announcementCount.value = announcements.total
    recentRegistrations.value = registrations.items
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
</style>