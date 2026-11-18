<script setup lang="ts">
const { siteStats } = useStats();
const { basicConfig } = useSysConfig();

const runningDays = computed(() => getRunningDays(basicConfig.value.established));
</script>

<template>
  <div class="card-widget card-webinfo">
    <div class="item-headline">
      <i class="ri-line-chart-fill" />
      <span>{{ $t('nav.siteInfo') }}</span>
    </div>
    <div class="webinfo">
      <div class="webinfo-item">
        <div class="item-name" :title="$t('widget.totalWords')">{{ $t('widget.totalWords') }}</div>
        <div class="item-count">{{ siteStats.total_words }}</div>
      </div>
      <div class="webinfo-item">
        <div class="item-name" :title="$t('widget.totalVisitors')">
          {{ $t('widget.totalVisitors') }}
        </div>
        <div class="item-count">{{ siteStats.total_visitors }}</div>
      </div>
      <div class="webinfo-item">
        <div class="item-name" :title="$t('widget.totalViews')">{{ $t('widget.totalViews') }}</div>
        <div class="item-count">{{ siteStats.total_page_views }}</div>
      </div>
      <div class="webinfo-item">
        <div class="item-name" :title="$t('widget.onlineNow')">{{ $t('widget.onlineNow') }}</div>
        <div class="item-count">{{ siteStats.online_users }}</div>
      </div>
      <div v-if="runningDays !== null" class="webinfo-item">
        <div class="item-name" :title="$t('widget.runningDays')">
          {{ $t('widget.runningDays') }}
        </div>
        <div class="item-count">{{ runningDays }}</div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.webinfo-item {
  display: flex;
  align-items: center;
  padding: 2px 10px 0;

  .item-name {
    flex: 1;
    min-width: 0;
    padding-right: 20px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .item-count {
    flex-shrink: 0;
  }
}

@media screen and (max-width: 900px) {
  .webinfo-item {
    padding: 2px 6px 0;
    font-size: 0.95rem;

    .item-name {
      padding-right: 12px;
    }
  }
}
</style>
