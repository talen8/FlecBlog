<script setup lang="ts">
definePageMeta({
  showSidebar: false,
});

const { title } = usePageSeo({
  path: '/statistics',
  title: $t('stats.title'),
  description: $t('stats.description'),
});

const { basicConfig } = useSysConfig();
const { siteStats: stats } = useStats();

const runningDays = computed(() => getRunningDays(basicConfig.value.established));

const formatNumber = (value: string | number) => {
  if (typeof value === 'string') return value;
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 10000) return `${(value / 10000).toFixed(1)}w`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return `${value}`;
};

const overviewCards = computed(() => [
  {
    key: 'words',
    label: $t('stats.words'),
    value: stats.value.total_words,
    icon: 'ri-file-text-line',
    hint: $t('stats.wordsHint'),
  },
  {
    key: 'pageviews',
    label: $t('stats.views'),
    value: stats.value.total_page_views,
    icon: 'ri-bar-chart-box-line',
    hint: $t('stats.viewsHint'),
  },
  {
    key: 'visitors',
    label: $t('common.guest'),
    value: stats.value.total_visitors,
    icon: 'ri-user-line',
    hint: $t('stats.visitorsHint'),
  },
  {
    key: 'articles',
    label: $t('nav.articles'),
    value: stats.value.total_articles,
    icon: 'ri-article-line',
    hint: $t('stats.contentHint'),
  },
  {
    key: 'categories',
    label: $t('nav.categories'),
    value: stats.value.total_categories,
    icon: 'ri-folder-2-line',
    hint: $t('stats.categoriesHint'),
  },
  {
    key: 'tags',
    label: $t('nav.tags'),
    value: stats.value.total_tags,
    icon: 'ri-price-tag-3-line',
    hint: $t('stats.tagsHint'),
  },
  {
    key: 'moments',
    label: $t('moment.title'),
    value: stats.value.total_moments,
    icon: 'ri-quill-pen-line',
    hint: $t('stats.momentsHint'),
  },
  {
    key: 'friends',
    label: $t('nav.friends'),
    value: stats.value.total_friends,
    icon: 'ri-links-line',
    hint: $t('stats.linksHint'),
  },
  {
    key: 'comments',
    label: $t('stats.comments'),
    value: stats.value.total_comments,
    icon: 'ri-message-3-line',
    hint: $t('stats.commentsHint'),
  },
]);

const visitCards = computed(() => [
  {
    label: $t('stats.todayVisitors'),
    value: stats.value.today_visitors,
  },
  {
    label: $t('stats.todayViews'),
    value: stats.value.today_pageviews,
  },
  {
    label: $t('stats.currentOnline'),
    value: stats.value.online_users,
  },
  {
    label: $t('stats.yesterdayVisitors'),
    value: stats.value.yesterday_visitors,
  },
  {
    label: $t('stats.yesterdayViews'),
    value: stats.value.yesterday_pageviews,
  },
  {
    label: $t('stats.monthViews'),
    value: stats.value.month_pageviews,
  },
]);
</script>

<template>
  <div id="statistics-page">
    <h1 class="page-title">{{ title }}</h1>

    <section id="overview" class="content-section">
      <div class="overview-grid">
        <article v-for="item in overviewCards" :key="item.key" class="stat-card">
          <div class="stat-card__icon">
            <i :class="item.icon" />
          </div>
          <div class="stat-card__content">
            <span class="stat-card__label">{{ item.label }}</span>
            <strong class="stat-card__value">{{ formatNumber(item.value) }}</strong>
            <span class="stat-card__hint">{{ item.hint }}</span>
          </div>
        </article>
      </div>
    </section>

    <section class="content-section split-section">
      <article id="traffic" class="panel-block">
        <div class="section-head">
          <div>
            <span class="section-kicker">Traffic</span>
            <h2>{{ $t('stats.visitOverview') }}</h2>
          </div>
        </div>

        <div class="traffic-list">
          <div v-for="item in visitCards" :key="item.label" class="traffic-item">
            <span class="traffic-item__label">{{ item.label }}</span>
            <strong class="traffic-item__value">
              {{ formatNumber(item.value) }}
            </strong>
          </div>
        </div>
      </article>

      <article class="panel-block note-panel">
        <div class="section-head">
          <div>
            <span class="section-kicker">Runtime</span>
            <h2>{{ $t('stats.siteInfo') }}</h2>
          </div>
        </div>

        <div class="runtime-cards">
          <article v-if="runningDays !== null" class="runtime-card">
            <span class="runtime-card__label">{{ $t('stats.runtime') }}</span>
            <strong class="runtime-card__value">{{ $t('stats.days', { n: runningDays }) }}</strong>
          </article>
          <article v-if="basicConfig.established" class="runtime-card">
            <span class="runtime-card__label">{{ $t('stats.establishedAt') }}</span>
            <strong class="runtime-card__value">{{ basicConfig.established }}</strong>
          </article>
        </div>
      </article>
    </section>
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/css/mixins' as *;

#statistics-page {
  @extend .cardHover;
  width: 100%;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 32px;

  .page-title {
    margin: 0 0 6px;
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.2;
  }

  .stat-card__hint,
  .traffic-item__label,
  .runtime-card__label {
    color: var(--theme-meta-color);
  }

  .section-kicker {
    display: inline-block;
    margin-bottom: 10px;
    color: var(--theme-color);
    font-size: 0.82rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .section-head,
  .stat-card {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .content-section {
    padding-top: 4px;
  }

  .split-section {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .panel-block {
    padding: 24px;
    border-radius: 22px;
    background:
      linear-gradient(
        180deg,
        color-mix(in srgb, var(--theme-color) 8%, transparent),
        transparent 120px
      ),
      var(--flec-card-bg);
    border: 1px solid var(--flec-border);
  }

  .section-head {
    margin-bottom: 22px;

    h2 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 700;
    }
  }

  .overview-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .stat-card {
    min-width: 0;
    padding: 20px;
    border-radius: 20px;
    background: var(--flec-card-bg);
    border: 1px solid var(--flec-border);
  }

  .stat-card__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border-radius: 16px;
    background: linear-gradient(
      135deg,
      color-mix(in srgb, var(--theme-color) 16%, transparent),
      color-mix(in srgb, var(--theme-color) 4%, transparent)
    );
    color: var(--theme-color);
    flex-shrink: 0;

    i {
      font-size: 1.45rem;
    }
  }

  .stat-card__content {
    flex: 1;
    min-width: 0;
  }

  .stat-card__label {
    display: block;
    color: var(--theme-meta-color);
  }

  .stat-card__hint,
  .traffic-item__label,
  .runtime-card__label {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 0.8rem;
  }

  .stat-card__value {
    display: block;
    margin: 8px 0 6px;
    font-size: 1.8rem;
    line-height: 1.1;
  }

  .traffic-list {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .runtime-cards {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .traffic-item,
  .runtime-card {
    padding: 18px;
    border-radius: 18px;
    background: var(--flec-heavy-bg);
  }

  .runtime-card {
    min-height: 96px;
  }

  .runtime-card__label {
    display: block;
  }

  .traffic-item__value,
  .runtime-card__value {
    display: block;
    margin-top: 8px;
    font-size: 1.7rem;
    line-height: 1.1;
  }
}

@media screen and (max-width: 1024px) {
  #statistics-page {
    padding: 30px;
    gap: 26px;

    .split-section {
      grid-template-columns: 1fr;
    }

    .overview-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}

@media screen and (max-width: 768px) {
  #statistics-page {
    padding: 18px;
    gap: 22px;

    .page-title {
      font-size: 1.4rem;
    }

    .panel-block,
    .stat-card {
      padding: 18px;
    }

    .overview-grid,
    .traffic-list {
      grid-template-columns: 1fr;
    }

    .section-head,
    .stat-card {
      flex-direction: column;
    }

    .stat-card__value,
    .traffic-item__value,
    .runtime-card__value {
      font-size: 1.45rem;
    }
  }
}
</style>
