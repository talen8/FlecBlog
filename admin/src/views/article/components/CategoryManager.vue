<template>
  <el-dialog
    v-model="visible"
    :title="t('category.managerTitle')"
    width="90%"
    style="max-width: 600px"
    :align-center="true"
  >
    <el-table v-loading="loading" :data="list" style="margin: 20px 0" max-height="350">
      <el-table-column
        prop="name"
        :label="t('category.name')"
        min-width="100"
        show-overflow-tooltip
      />
      <el-table-column
        prop="description"
        :label="t('category.description')"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column prop="count" :label="t('category.articleCount')" width="80" align="center" />
      <el-table-column prop="sort" :label="t('category.sort')" width="80" align="center" />
      <el-table-column :label="t('category.actions')" width="110" align="center" fixed="right">
        <template #header>
          <el-button type="primary" plain size="small" @click="openForm()">{{
            t('common.create')
          }}</el-button>
        </template>
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="openForm(row)">{{
            t('category.edit')
          }}</el-button>
          <el-button type="danger" link size="small" @click="remove(row)">{{
            t('category.delete')
          }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="formVisible"
      :title="current.id ? t('category.edit') : t('common.create')"
      width="90%"
      style="max-width: 400px"
      append-to-body
    >
      <el-form :model="current" label-width="80px">
        <el-form-item :label="t('category.formName')" required>
          <el-input v-model="current.name" :placeholder="t('category.namePlaceholder')" />
        </el-form-item>
        <el-form-item :label="t('category.description')">
          <el-input
            v-model="current.description"
            type="textarea"
            :placeholder="t('category.descriptionPlaceholder')"
          />
        </el-form-item>
        <el-form-item :label="t('category.sort')">
          <el-input-number v-model="current.sort" :min="0" />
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
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/api/category';
import type { Category } from '@/types/category';
import { t } from '@/utils/i18n';
const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits(['update:modelValue']);

const visible = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
});

const loading = ref(false);
const list = ref<Category[]>([]);

const formVisible = ref(false);
const current = ref<Partial<Category>>({
  id: 0,
  name: '',
  description: '',
  sort: 0,
});

// 弹窗打开时加载数据（immediate 确保懒挂载组件首次打开时也能加载）
watch(
  visible,
  val => {
    if (val) loadData();
  },
  { immediate: true }
);

// 加载分类列表
async function loadData() {
  loading.value = true;
  try {
    const res = await getCategories();
    list.value = res.list;
  } catch (_error) {
    ElMessage.error(t('category.loadFailed'));
  } finally {
    loading.value = false;
  }
}

// 打开表单
function openForm(row?: Category) {
  if (row) {
    current.value = { ...row };
  } else {
    current.value = { id: 0, name: '', description: '', sort: 0 };
  }
  formVisible.value = true;
}

async function remove(row: Category) {
  try {
    await ElMessageBox.confirm(t('category.deleteConfirm'));
    await deleteCategory(row.id);
    await loadData();
  } catch {}
}

async function save() {
  if (!current.value.name?.trim()) {
    return ElMessage.warning(t('category.nameRequired'));
  }

  loading.value = true;
  try {
    if (current.value.id) {
      await updateCategory(current.value.id, current.value);
    } else {
      await createCategory(current.value);
    }
    await loadData();
    formVisible.value = false;
  } catch (_error) {
    ElMessage.error(t('category.saveFailed'));
  } finally {
    loading.value = false;
  }
}
</script>
