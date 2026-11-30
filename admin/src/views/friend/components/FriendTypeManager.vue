<template>
  <el-dialog
    v-model="visible"
    :title="t('friend.typeManageTitle')"
    width="90%"
    style="max-width: 600px"
    :align-center="true"
  >
    <el-table v-loading="loading" :data="list" style="margin: 20px 0" max-height="350">
      <el-table-column
        prop="name"
        :label="t('friend.typeName')"
        min-width="80"
        show-overflow-tooltip
      />
      <el-table-column prop="sort" :label="t('friend.sort')" width="60" align="center" />
      <el-table-column prop="is_visible" :label="t('friend.visible')" width="80" align="center">
        <template #default="{ row }">
          <el-tag :type="row.is_visible ? 'success' : 'info'" size="small">
            {{ row.is_visible ? t('friend.visible') : t('friend.hidden') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="count" :label="t('friend.friendCount')" width="80" align="center" />
      <el-table-column :label="t('friend.colActions')" width="110" align="center" fixed="right">
        <template #header>
          <el-button type="primary" plain size="small" @click="openForm()">
            {{ t('common.create') }}
          </el-button>
        </template>
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="openForm(row)">
            {{ t('friend.edit') }}
          </el-button>
          <el-button type="danger" link size="small" @click="remove(row)">
            {{ t('friend.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="formVisible"
      :title="current.id ? t('friend.editType') : t('friend.createType')"
      width="90%"
      style="max-width: 400px"
      append-to-body
    >
      <el-form :model="current" label-width="80px">
        <el-form-item :label="t('friend.typeName')" required>
          <el-input
            v-model="current.name"
            :placeholder="t('friend.typeNamePlaceholder')"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item :label="t('friend.sort')">
              <el-input-number v-model="current.sort" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item :label="t('friend.visible')">
              <el-switch
                v-model="current.is_visible"
                :active-text="t('friend.visible')"
                :inactive-text="t('friend.hidden')"
              />
            </el-form-item>
          </el-col>
        </el-row>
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
import { getFriendTypes, createFriendType, updateFriendType, deleteFriendType } from '@/api/friend';
import { t } from '@/utils/i18n';
import type { FriendType } from '@/types/friend';
const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits(['update:modelValue', 'success']);

// 暴露方法给父组件调用
defineExpose({
  refreshData: loadData,
});

const visible = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
});

const loading = ref(false);
const list = ref<FriendType[]>([]);

const formVisible = ref(false);
const current = ref<Partial<FriendType>>({
  id: 0,
  name: '',
  sort: 5,
  is_visible: true,
  count: 0,
});

// 弹窗打开时加载数据（immediate 确保懒挂载组件首次打开时也能加载）
watch(
  visible,
  val => {
    if (val) loadData();
  },
  { immediate: true }
);

// 加载友链类型列表
async function loadData() {
  loading.value = true;
  try {
    const res = await getFriendTypes();
    list.value = res.list;
  } catch (_error) {
    ElMessage.error(t('friend.loadTypeListFailed'));
  } finally {
    loading.value = false;
  }
}

// 打开表单
function openForm(row?: FriendType) {
  if (row) {
    current.value = { ...row };
  } else {
    current.value = {
      id: 0,
      name: '',
      sort: 5,
      is_visible: true,
      count: 0,
    };
  }
  formVisible.value = true;
}

// 删除友链类型
async function remove(row: FriendType) {
  try {
    await ElMessageBox.confirm(t('friend.deleteTypeConfirm'), t('friend.confirmTitle'), {
      type: 'warning',
    });
    await deleteFriendType(row.id);
    await loadData();
    emit('success'); // 通知父组件刷新
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error);
    }
  }
}

// 保存友链类型
async function save() {
  if (!current.value.name?.trim()) {
    return ElMessage.warning(t('friend.typeNameRequired'));
  }

  loading.value = true;
  try {
    if (current.value.id) {
      await updateFriendType(current.value.id, {
        name: current.value.name,
        sort: current.value.sort,
        is_visible: current.value.is_visible,
      });
    } else {
      await createFriendType({
        name: current.value.name,
        sort: current.value.sort,
        is_visible: current.value.is_visible,
      });
    }
    await loadData();
    formVisible.value = false;
    emit('success');
  } catch (_error) {
    ElMessage.error(t('friend.saveFailed'));
  } finally {
    loading.value = false;
  }
}
</script>
