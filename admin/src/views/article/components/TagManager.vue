<template>
  <el-dialog
    v-model="visible"
    :title="t('tag.managerTitle')"
    width="90%"
    style="max-width: 600px"
    :align-center="true"
  >
    <el-table v-loading="loading" :data="list" style="margin: 20px 0" max-height="350">
      <el-table-column prop="name" :label="t('tag.name')" min-width="100" show-overflow-tooltip />
      <el-table-column
        prop="description"
        :label="t('tag.description')"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column prop="count" :label="t('tag.articleCount')" width="80" align="center" />
      <el-table-column :label="t('tag.actions')" width="110" align="center" fixed="right">
        <template #header>
          <el-button type="primary" plain size="small" @click="openForm()">{{
            t('common.create')
          }}</el-button>
        </template>
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="openForm(row)">{{
            t('tag.edit')
          }}</el-button>
          <el-button type="danger" link size="small" @click="remove(row)">{{
            t('tag.delete')
          }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="formVisible"
      :title="current.id ? t('tag.edit') : t('common.create')"
      width="90%"
      style="max-width: 400px"
      append-to-body
    >
      <el-form :model="current" label-width="80px">
        <el-form-item :label="t('tag.formName')" required>
          <el-input v-model="current.name" :placeholder="t('tag.namePlaceholder')" />
        </el-form-item>
        <el-form-item :label="t('tag.description')">
          <el-input
            v-model="current.description"
            type="textarea"
            :placeholder="t('tag.descriptionPlaceholder')"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="save">{{ t('common.confirm') }}</el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getTags, createTag, updateTag, deleteTag } from '@/api/tag';
import type { Tag } from '@/types/tag';
import { t } from '@/utils/i18n';

const props = defineProps<{ modelValue: boolean }>();

const emit = defineEmits(['update:modelValue']);

const visible = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
});

const loading = ref(false);
const list = ref<Tag[]>([]);

const formVisible = ref(false);
const current = ref<Partial<Tag>>({ id: 0, name: '', description: '' });

// 弹窗打开时加载数据（immediate 确保懒挂载组件首次打开时也能加载）
watch(
  visible,
  val => {
    if (val) loadData();
  },
  { immediate: true }
);

// 加载标签列表
async function loadData() {
  loading.value = true;
  try {
    const res = await getTags();
    list.value = res.list;
  } catch (_error) {
    ElMessage.error(t('tag.loadFailed'));
  } finally {
    loading.value = false;
  }
}

// 打开表单
function openForm(row?: Tag) {
  if (row) {
    current.value = { ...row };
  } else {
    current.value = { id: 0, name: '', description: '' };
  }
  formVisible.value = true;
}

async function remove(row: Tag) {
  try {
    await ElMessageBox.confirm(t('tag.deleteConfirm'));
    await deleteTag(row.id);
    await loadData();
  } catch {}
}

async function save() {
  if (!current.value.name?.trim()) {
    return ElMessage.warning(t('tag.nameRequired'));
  }

  loading.value = true;
  try {
    if (current.value.id) {
      await updateTag(current.value.id, current.value);
    } else {
      await createTag(current.value);
    }
    await loadData();
    formVisible.value = false;
  } catch (_error) {
    ElMessage.error(t('tag.saveFailed'));
  } finally {
    loading.value = false;
  }
}
</script>
