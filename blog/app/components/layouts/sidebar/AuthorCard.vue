<script setup lang="ts">
const { basicConfig } = useSysConfig();
const { themeConfig } = useTheme();
const { siteStats } = useStats();
const avatarUrl = computed(() => basicConfig.value.author_avatar || '/avatar.webp');

const articlesTotal = computed(() => siteStats.value.total_articles);
const categoriesTotal = computed(() => siteStats.value.total_categories);
const tagsTotal = computed(() => siteStats.value.total_tags);

const contacts = computed(() => {
  const socialList = parseJSON<Array<{ name: string; url: string; icon: string }>>(
    themeConfig.value.sidebar_social,
    []
  );
  return socialList.filter(item => item.url && item.url.trim() !== '');
});
</script>

<template>
  <div class="card-widget card-info">
    <div class="author-avatar">
      <NuxtImg :src="avatarUrl" :alt="$t('common.avatar')" loading="lazy" />
    </div>
    <div class="author-name">{{ basicConfig.author }}</div>
    <div class="author-desc">{{ basicConfig.author_desc }}</div>
    <div class="site-data">
      <router-link to="/archive" :aria-label="$t('nav.viewAllArticles', { n: articlesTotal })">
        <div class="headline" :title="$t('nav.articles')">{{ $t('nav.articles') }}</div>
        <div class="num">{{ articlesTotal }}</div>
      </router-link>
      <router-link
        to="/categories"
        :aria-label="$t('nav.viewAllCategories', { n: categoriesTotal })"
      >
        <div class="headline" :title="$t('nav.categories')">{{ $t('nav.categories') }}</div>
        <div class="num">{{ categoriesTotal }}</div>
      </router-link>
      <router-link to="/tags" :aria-label="$t('nav.viewAllTags', { n: tagsTotal })">
        <div class="headline" :title="$t('nav.tags')">{{ $t('nav.tags') }}</div>
        <div class="num">{{ tagsTotal }}</div>
      </router-link>
    </div>
    <a href="/subscribe" class="card-info-btn">{{ $t('nav.subscribeSite') }}</a>
    <div class="card-info-icons">
      <a
        v-for="contact in contacts"
        :key="contact.name"
        :href="contact.url"
        class="icon"
        target="_blank"
        :aria-label="$t('nav.visitContact', { name: contact.name })"
        rel="noopener noreferrer"
      >
        <i :class="contact.icon" aria-hidden="true" />
      </a>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.card-info {
  text-align: center;

  .author-avatar {
    overflow: hidden;
    margin: 0 auto;
    width: 110px;
    height: 110px;
    border-radius: 50%;

    img {
      object-fit: cover;
      width: 100%;
      height: 100%;
    }
  }

  .author-name {
    font-weight: 500;
    font-size: 1.57em;
  }

  .author-desc {
    margin-top: -0.42em;
  }

  .site-data {
    margin: 14px 0 4px;
    display: table;
    width: 100%;
    table-layout: fixed;

    a {
      display: table-cell;
      transition: all 0.2s;

      .headline {
        font-size: 0.95rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .num {
        margin-top: -0.45rem;
        font-size: 1.2rem;
      }

      &:hover {
        color: var(--flec-btn-hover);
      }
    }
  }

  .card-info-btn {
    display: block;
    margin-top: 14px;
    background-color: var(--flec-btn);
    color: #fff;
    line-height: 2.4;
    border-radius: 7px;

    &:hover {
      background-color: var(--flec-btn-hover);
    }
  }

  .card-info-icons {
    margin: 6px 0 -6px;

    .icon {
      margin: 0 10px;
      color: var(--font-color);
      font-size: 1.4em;
    }
  }
}

@media screen and (max-width: 900px) {
  .card-info {
    .author-avatar {
      width: 90px;
      height: 90px;
    }

    .author-name {
      font-size: 1.4em;
    }

    .site-data {
      margin: 10px 0 2px;

      a {
        .headline {
          font-size: 0.9rem;
        }

        .num {
          font-size: 1.1rem;
        }
      }
    }

    .card-info-btn {
      margin-top: 10px;
      line-height: 2.2;
    }

    .card-info-icons {
      margin: 4px 0 -4px;

      .icon {
        margin: 0 8px;
        font-size: 1.3em;
      }
    }
  }
}
</style>
