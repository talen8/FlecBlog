<template>
  <section class="page-container">
    <header class="page-header">
      <h1>版本管理</h1>
      <t-button theme="primary" :loading="syncing" @click="onSync">
        <template #icon>
          <t-icon name="refresh" />
        </template>
        同步 GitHub
      </t-button>
    </header>

    <t-table
      class="page-table"
      height="calc(100% - 64px)"
      :columns="columns"
      :data="versions"
      :loading="loading"
      row-key="version"
      empty="暂无版本"
      table-layout="fixed"
      :pagination="pagination"
      @page-change="onPageChange"
    >
      <template #enabled="{ row }">
        <div class="push-cell">
          <t-switch
            :value="row.enabled"
            :custom-value="[1, 0]"
            :loading="switchingVersion === row.version"
            :before-change="() => onToggle(row)"
          />
          <span :class="['push-text', { 'push-text--on': row.enabled }]">
            {{ row.enabled ? '已推送' : '未推送' }}
          </span>
        </div>
      </template>
      <template #operations="{ row }">
        <div class="row-actions">
          <t-button
            size="small"
            variant="text"
            @click="openEdit(row)"
          >
            编辑
          </t-button>
          <t-popconfirm
            theme="danger"
            :content="`确定删除 ${row.version}？删除后不可恢复。`"
            @confirm="onDelete(row.version)"
          >
            <t-button size="small" variant="text" theme="danger">
              删除
            </t-button>
          </t-popconfirm>
        </div>
      </template>
    </t-table>

    <t-dialog
      v-model:visible="editVisible"
      header="编辑版本"
      :confirm-loading="saving"
      destroy-on-close
      @confirm="onSave"
      @cancel="editVisible = false"
    >
      <t-form ref="formRef" :data="editForm" :rules="rules" label-align="top">
        <t-form-item label="版本号" name="version">
          <t-input v-model="editForm.version" disabled />
        </t-form-item>
        <t-form-item label="发布日期" name="date">
          <t-date-picker v-model="editForm.date" value-type="YYYY-MM-DD" style="width: 100%" />
        </t-form-item>
        <t-form-item label="更新内容" name="changes">
          <t-textarea
            v-model="editForm.changes"
            :autosize="{ minRows: 6, maxRows: 14 }"
            placeholder="每行一条更新说明"
          />
        </t-form-item>
      </t-form>
    </t-dialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import type { FormInstanceFunctions, FormRules, PrimaryTableCol } from 'tdesign-vue-next'
import { deleteVersion, listVersions, syncVersions, updateVersion } from '@/api'
import { notifyError, notifySuccess, runWithFlag, usePagedRows, validateForm } from '@/composables'
import type { Version } from '@/types/versions'

defineOptions({ name: 'VersionsView' })

const { rows: versions, loading, pagination, load, onPageChange } = usePagedRows<Version>(
  (query) => listVersions(query)
)
const syncing = ref(false)
const switchingVersion = ref<string | null>(null)

const editVisible = ref(false)
const saving = ref(false)
const editingVersion = ref('')
const formRef = ref<FormInstanceFunctions>()
const editForm = reactive({ version: '', date: '', changes: '' })

const rules: FormRules = {
  date: [{ required: true, message: '请选择发布日期', trigger: 'change' }],
  changes: [{ required: true, message: '请填写更新内容', trigger: 'blur' }],
}

const columns: PrimaryTableCol[] = [
  { colKey: 'version', title: '版本', width: 150 },
  { colKey: 'date', title: '日期', width: 130 },
  { colKey: 'changes', title: '更新内容', ellipsis: true },
  { colKey: 'enabled', title: '推送状态', width: 170 },
  { colKey: 'operations', title: '操作', width: 160, fixed: 'right' },
]

async function onSync() {
  await runWithFlag(syncing, async () => {
    const result = await syncVersions()
    notifySuccess(`同步成功，新增 ${result.count ?? 0} 个版本`)
    await load()
  })
}

/** 切换推送状态 */
async function onToggle(row: Version): Promise<boolean> {
  switchingVersion.value = row.version
  try {
    await updateVersion(row.version, { enabled: row.enabled === 1 ? 0 : 1 })
    notifySuccess(row.enabled ? '已取消推送' : '已推送')
    await load()
    return true
  } catch (error) {
    notifyError(error)
    return false
  } finally {
    switchingVersion.value = null
  }
}

function openEdit(row: Version) {
  editingVersion.value = row.version
  editForm.version = row.version
  editForm.date = row.date
  editForm.changes = row.changes || ''
  editVisible.value = true
}

async function onSave() {
  if (!(await validateForm(formRef.value))) return

  await runWithFlag(saving, async () => {
    await updateVersion(editingVersion.value, {
      date: editForm.date,
      changes: editForm.changes,
    })
    editVisible.value = false
    notifySuccess('版本已更新')
    await load()
  })
}

async function onDelete(version: string) {
  try {
    await deleteVersion(version)
    notifySuccess('版本已删除')
    await load()
  } catch (error) {
    notifyError(error)
  }
}

onMounted(load)
</script>

<style scoped>
.push-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.push-text {
  font-size: 13px;
  color: var(--td-text-color-secondary);
}

.push-text--on {
  color: var(--td-success-color);
}
</style>