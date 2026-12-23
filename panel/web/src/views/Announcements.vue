<template>
  <section class="page-container">
    <header class="page-header">
      <h1>公告管理</h1>
      <t-button theme="primary" @click="openCreate">
        <template #icon>
          <t-icon name="add" />
        </template>
        发布公告
      </t-button>
    </header>

    <t-table
      class="page-table"
      height="calc(100% - 64px)"
      :columns="columns"
      :data="announcements"
      :loading="loading"
      row-key="id"
      empty="暂无公告"
      table-layout="fixed"
      :pagination="pagination"
      @page-change="onPageChange"
    >
      <template #created_at="{ row }">
        {{ formatShanghaiTime(row.created_at) }}
      </template>
      <template #link="{ row }">
        <t-link v-if="row.link" :href="row.link" target="_blank" rel="noopener noreferrer">
          {{ row.link }}
        </t-link>
        <span v-else>—</span>
      </template>
      <template #operations="{ row }">
        <t-popconfirm
          theme="danger"
          :content="`确定删除公告「${row.title}」？`"
          @confirm="onDelete(row.id)"
        >
          <t-button size="small" variant="text" theme="danger">
            删除
          </t-button>
        </t-popconfirm>
      </template>
    </t-table>

    <t-dialog
      v-model:visible="createVisible"
      header="发布公告"
      :confirm-loading="saving"
      confirm-btn="发布"
      destroy-on-close
      @confirm="onSave"
      @cancel="createVisible = false"
    >
      <t-form ref="formRef" :data="form" :rules="rules" label-align="top">
        <t-form-item label="标题" name="title">
          <t-input v-model="form.title" maxlength="100" placeholder="公告标题" />
        </t-form-item>
        <t-form-item label="内容" name="content">
          <t-textarea
            v-model="form.content"
            :autosize="{ minRows: 4, maxRows: 10 }"
            placeholder="公告内容"
          />
        </t-form-item>
        <t-form-item label="链接（可选）" name="link">
          <t-input v-model="form.link" placeholder="https://..." />
        </t-form-item>
      </t-form>
    </t-dialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { FormInstanceFunctions, FormRules, PrimaryTableCol } from 'tdesign-vue-next'
import { createAnnouncement, deleteAnnouncement, listAnnouncements } from '@/api'
import { notifyError, notifySuccess, runWithFlag, usePagedRows, validateForm } from '@/composables'
import type { Announcement } from '@/types/announcements'
import { formatShanghaiTime } from '@/utils'

defineOptions({ name: 'AnnouncementsView' })

const { rows: announcements, loading, pagination, load, onPageChange } =
  usePagedRows<Announcement>((query) => listAnnouncements(query))
const saving = ref(false)
const createVisible = ref(false)
const formRef = ref<FormInstanceFunctions>()
const form = ref({ title: '', content: '', link: '' })

const rules: FormRules = {
  title: [
    { required: true, message: '请填写标题', trigger: 'blur' },
    { max: 100, message: '标题不能超过 100 个字符', trigger: 'blur' },
  ],
  content: [{ required: true, message: '请填写内容', trigger: 'blur' }],
  link: [{ url: true, message: '请输入合法的链接', trigger: 'blur' }],
}

const columns: PrimaryTableCol[] = [
  { colKey: 'title', title: '标题', width: 200 },
  { colKey: 'content', title: '内容', ellipsis: true },
  { colKey: 'link', title: '链接', width: 220, ellipsis: true },
  { colKey: 'created_at', title: '时间', width: 180 },
  { colKey: 'operations', title: '操作', width: 160, fixed: 'right' },
]

function openCreate() {
  form.value = { title: '', content: '', link: '' }
  createVisible.value = true
}

async function onSave() {
  if (!(await validateForm(formRef.value))) return

  await runWithFlag(saving, async () => {
    await createAnnouncement({
      title: form.value.title.trim(),
      content: form.value.content.trim(),
      link: form.value.link.trim() || undefined,
    })
    createVisible.value = false
    notifySuccess('公告已发布')
    await load()
  })
}

async function onDelete(id: number) {
  try {
    await deleteAnnouncement(id)
    notifySuccess('公告已删除')
    await load()
  } catch (error) {
    notifyError(error)
  }
}

onMounted(load)
</script>