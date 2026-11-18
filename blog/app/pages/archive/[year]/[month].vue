<script lang="ts" setup>
definePageMeta({});

const route = useRoute();
const year = route.params.year as string;
const month = route.params.month as string;

// SSR 获取年月归档列表 + 分页
const { data: list, page } = useArticleList(() => ({
  year: route.params.year as string,
  month: route.params.month as string,
}));

const articles = computed(() => list.value?.list ?? []);
const total = computed(() => list.value?.total ?? 0);

// 列表标题：归档 - YYYY年MM月
const listTitle = computed(() => $t('seo.archiveListTitle', { year, month }));

// 标签页标题：YYYYMM归档
useHead({
  title: () => $t('seo.archiveYearMonthTitle', { year, month }),
});

useSeoMeta({
  title: () => $t('seo.archiveYearMonthTitleFull', { year, month }),
  description: () =>
    $t('seo.archiveYearMonthDescription', {
      year,
      month,
      n: total.value,
    }),
});

// 处理分页变化
const handlePageChange = (p: number) => {
  page.value = p;
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};
</script>

<template>
  <div id="page">
    <FeaturesArchiveArticleList
      :articles="articles"
      :group-by-year="false"
      :title="listTitle"
      :total="total"
    />

    <UiPagination
      v-if="total > 10"
      :total="total"
      :current-page="page"
      :page-size="10"
      @change="handlePageChange"
    />
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/css/mixins' as *;

#page {
  @extend .cardHover;
  align-self: flex-start;
  padding: 40px;
}

// 响应式设计
@media screen and (max-width: 1024px) {
  #page {
    padding: 30px;
  }
}

@media screen and (max-width: 768px) {
  #page {
    padding: 18px;
  }
}
</style>
