<script lang="ts" setup>
const { basicConfig } = useSysConfig();
const { themeConfig } = useTheme();

const license = computed(() => getLicense(themeConfig.value.copyright_license));

const contactEmail = computed(() => basicConfig.value.author_email || '');

definePageMeta({
  showSidebar: false,
});

const { title } = usePageSeo({
  path: '/copyright',
  title: $t('content.copyright.title'),
  description: () => $t('content.copyright.description', { license: license.value.short }),
});
</script>

<template>
  <div id="page">
    <div class="page-title">{{ title }}</div>

    <div class="content">
      <p>{{ $t('content.copyright.s1.t1') }}</p>

      <p>
        {{ $t('content.copyright.s1.t2') }}
        <a :href="license.url" target="_blank" rel="noopener noreferrer">{{ license.name }}</a
        >{{ $t('content.copyright.s1.t3', { license: license.short }) }}
      </p>

      <h1>{{ $t('content.copyright.s2.t1') }}</h1>

      <p v-if="license.clauses.includes('cc0')">
        {{ $t('content.copyright.s2.t2') }}
        {{ license.short }}
        {{ $t('content.copyright.s2.t3') }}
      </p>
      <p v-else>
        {{ $t('content.copyright.s2.t4') }}
      </p>

      <h1>{{ $t('content.copyright.s3.t1') }}</h1>

      <p>{{ license.short }} {{ $t('content.copyright.s3.t2') }}</p>

      <template v-if="license.clauses.includes('by')">
        <h2>{{ $t('content.copyright.s3.t3') }}</h2>
        <p>{{ $t('content.copyright.s3.t4') }}</p>
        <ul>
          <li>{{ $t('content.copyright.s3.t5') }}</li>
          <li>{{ $t('content.copyright.s3.t6') }}</li>
          <li>{{ $t('content.copyright.s3.t7') }}</li>
        </ul>
      </template>

      <template v-if="license.clauses.includes('nc')">
        <h2>{{ $t('content.copyright.s3.t8') }}</h2>
        <p>{{ $t('content.copyright.s3.t9') }}</p>
        <ul>
          <li>{{ $t('content.copyright.s3.t10') }}</li>
          <li>{{ $t('content.copyright.s3.t11') }}</li>
          <li>{{ $t('content.copyright.s3.t12') }}</li>
          <li>{{ $t('content.copyright.s3.t13') }}</li>
        </ul>
      </template>

      <template v-if="license.clauses.includes('nd')">
        <h2>{{ $t('content.copyright.s3.t14') }}</h2>
        <p>{{ $t('content.copyright.s3.t15') }}</p>
        <ul>
          <li>{{ $t('content.copyright.s3.t16') }}</li>
          <li>{{ $t('content.copyright.s3.t17') }}</li>
          <li>{{ $t('content.copyright.s3.t18') }}</li>
          <li>{{ $t('content.copyright.s3.t19') }}</li>
        </ul>
      </template>

      <template v-if="license.clauses.includes('sa')">
        <h2>{{ $t('content.copyright.s3.t20') }}</h2>
        <p>{{ $t('content.copyright.s3.t21') }}</p>
        <ul>
          <li>{{ $t('content.copyright.s3.t22') }}</li>
          <li>{{ $t('content.copyright.s3.t23') }}</li>
          <li>{{ $t('content.copyright.s3.t24') }}</li>
        </ul>
      </template>

      <template v-if="license.clauses.includes('cc0')">
        <h2>{{ $t('content.copyright.s3.t25') }}</h2>
        <p>{{ $t('content.copyright.s3.t26') }}</p>
        <ul>
          <li>{{ $t('content.copyright.s3.t27') }}</li>
          <li>{{ $t('content.copyright.s3.t28') }}</li>
          <li>{{ $t('content.copyright.s3.t29') }}</li>
          <li>{{ $t('content.copyright.s3.t30') }}</li>
        </ul>
      </template>

      <h1>{{ $t('content.copyright.s4.t1') }}</h1>

      <p v-if="license.clauses.includes('cc0')">
        {{ $t('content.copyright.s4.t2') }} {{ license.short }} {{ $t('content.copyright.s4.t3') }}
      </p>
      <p v-else>{{ $t('content.copyright.s4.t4') }}</p>
      <ul>
        <li>{{ $t('content.copyright.s4.t5') }}</li>
        <li>{{ $t('content.copyright.s4.t6') }}</li>
        <li>{{ $t('content.copyright.s4.t7') }}</li>
        <li>{{ $t('content.copyright.s4.t8') }}</li>
      </ul>

      <p>
        <strong>{{ $t('content.copyright.s4.t9') }}</strong
        >{{ $t('content.copyright.s4.t10') }}
      </p>

      <h1>{{ $t('content.copyright.s5.t1') }}</h1>

      <p>{{ $t('content.copyright.s5.t2') }}</p>

      <ul>
        <li>
          <strong>{{ $t('content.copyright.s5.t3') }}</strong
          >{{ $t('content.copyright.s5.t4') }}
        </li>
        <li>
          <strong>{{ $t('content.copyright.s5.t5') }}</strong
          >{{ $t('content.copyright.s5.t6') }}
        </li>
        <li>
          <strong>{{ $t('content.copyright.s5.t7') }}</strong
          >{{ $t('content.copyright.s5.t8') }}
        </li>
      </ul>

      <p>
        {{ $t('content.copyright.s5.t9') }}<strong>{{ contactEmail }}</strong>
      </p>

      <h1>{{ $t('content.copyright.s6.t1') }}</h1>

      <p>
        {{ $t('content.copyright.s6.t2') }}
      </p>

      <h1>{{ $t('content.copyright.s7.t1') }}</h1>

      <p>
        {{ $t('content.copyright.s7.t2') }}
      </p>

      <p class="update-time">{{ $t('content.copyright.s7.t3') }}</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/css/mixins' as *;

#page {
  @extend .cardHover;
  align-self: flex-start;
  padding: 40px;

  .page-title {
    margin: 0 0 10px;
    font-weight: bold;
    font-size: 2rem;
  }

  .content {
    color: var(--font-color);
    line-height: 1.8;
    font-size: 1rem;

    h1 {
      font-size: 1.5rem;
      font-weight: 600;
      margin: 2rem 0 1rem;
      color: var(--font-color);

      &:first-child {
        margin-top: 1.5rem;
      }
    }

    h2 {
      font-size: 1.25rem;
      font-weight: 600;
      margin: 1.75rem 0 0.875rem;
      color: var(--font-color);
    }

    p {
      margin: 1rem 0;
      text-align: justify;
    }

    a {
      color: var(--theme-color);
      text-decoration: none;
      font-weight: 500;

      &:hover {
        text-decoration: underline;
      }
    }

    strong {
      font-weight: 600;
      color: var(--font-color);
    }

    ul {
      list-style: disc;
      padding-left: 2rem;
      margin: 1rem 0;

      li {
        margin: 0.5rem 0;
      }
    }

    .update-time {
      margin-top: 3rem;
      color: var(--theme-meta-color);
      font-size: 0.875rem;
      text-align: right;
      font-weight: 500;
    }
  }
}

// 响应式设计
@media screen and (max-width: 1024px) {
  #page {
    padding: 30px;

    .page-title {
      font-size: 1.75rem;
    }

    .content {
      h1 {
        font-size: 1.35rem;
        margin: 1.75rem 0 0.85rem;
      }

      h2 {
        font-size: 1.15rem;
        margin: 1.5rem 0 0.75rem;
      }

      p {
        font-size: 0.95rem;
      }

      ul {
        li {
          font-size: 0.95rem;
        }
      }
    }
  }
}

@media screen and (max-width: 768px) {
  #page {
    padding: 18px;

    .page-title {
      font-size: 1.4rem;
    }

    .content {
      font-size: 0.9rem;

      h1 {
        font-size: 1.25rem;
        margin: 1.5rem 0 0.75rem;
      }

      h2 {
        font-size: 1.1rem;
        margin: 1.35rem 0 0.65rem;
      }

      p {
        font-size: 0.9rem;
      }

      ul {
        padding-left: 1.5rem;

        li {
          margin: 0.4rem 0;
          font-size: 0.9rem;
        }
      }

      .update-time {
        font-size: 0.8rem;
      }
    }
  }
}
</style>
