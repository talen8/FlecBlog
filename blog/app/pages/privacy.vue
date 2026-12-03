<script lang="ts" setup>
const { basicConfig } = useSysConfig();

definePageMeta({
  showSidebar: false,
});

const { title } = usePageSeo({
  path: '/privacy',
  title: $t('content.privacy.title'),
  description: $t('content.privacy.description'),
});

const contactEmail = computed(() => basicConfig.value.author_email || '');
</script>

<template>
  <div id="page">
    <div class="page-title">{{ title }}</div>

    <div class="content">
      <p>{{ $t('content.privacy.s1.t1') }}</p>

      <p>
        {{ $t('content.privacy.s1.t2') }}
        <strong>{{ contactEmail }}</strong
        >{{ $t('content.privacy.s1.t3') }}
      </p>

      <h1>{{ $t('content.privacy.s2.t1') }}</h1>

      <h2>{{ $t('content.privacy.s2.t2') }}</h2>

      <p>{{ $t('content.privacy.s2.t3') }}</p>

      <ul>
        <li>{{ $t('content.privacy.s2.t4') }}</li>
        <li>{{ $t('content.privacy.s2.t5') }}</li>
        <li>{{ $t('content.privacy.s2.t6') }}</li>
      </ul>

      <h2>{{ $t('content.privacy.s2.t7') }}</h2>

      <p>
        <strong>{{ $t('content.privacy.s2.t8') }}</strong>
      </p>
      <ul>
        <li>{{ $t('content.privacy.s2.t9') }}</li>
        <li>{{ $t('content.privacy.s2.t10') }}</li>
      </ul>

      <p>
        <strong>{{ $t('content.privacy.s2.t11') }}</strong>
      </p>
      <ul>
        <li>{{ $t('content.privacy.s2.t12') }}</li>
        <li>{{ $t('content.privacy.s2.t13') }}</li>
        <li>{{ $t('content.privacy.s2.t14') }}</li>
      </ul>

      <p>
        <strong>{{ $t('content.privacy.s2.t15') }}</strong>
      </p>
      <ul>
        <li>{{ $t('content.privacy.s2.t16') }}</li>
        <li>{{ $t('content.privacy.s2.t17') }}</li>
      </ul>

      <h1>{{ $t('content.privacy.s3.t1') }}</h1>

      <p>{{ $t('content.privacy.s3.t2') }}</p>

      <ul>
        <li>{{ $t('content.privacy.s3.t3') }}</li>
        <li>{{ $t('content.privacy.s3.t4') }}</li>
        <li>{{ $t('content.privacy.s3.t5') }}</li>
        <li>{{ $t('content.privacy.s3.t6') }}</li>
        <li>{{ $t('content.privacy.s3.t7') }}</li>
      </ul>

      <h1>{{ $t('content.privacy.s4.t1') }}</h1>

      <p>
        <strong>{{ $t('content.privacy.s4.t2') }}</strong
        >{{ $t('content.privacy.s4.t3') }}
      </p>

      <p>
        <strong>{{ $t('content.privacy.s4.t4') }}</strong
        >{{ $t('content.privacy.s4.t5') }}
        <router-link to="/cookies">{{ $t('content.privacy.s4.t6') }}</router-link
        >{{ $t('content.privacy.s4.t7') }}
      </p>

      <h1>{{ $t('content.privacy.s5.t1') }}</h1>

      <p>{{ $t('content.privacy.s5.t2') }}</p>

      <ul>
        <li>
          <strong>{{ $t('content.privacy.s5.t3') }}</strong
          >{{ $t('content.privacy.s5.t4') }}
        </li>
        <li>
          <strong>{{ $t('content.privacy.s5.t5') }}</strong
          >{{ $t('content.privacy.s5.t6') }}
        </li>
        <li>
          <strong>{{ $t('content.privacy.s5.t7') }}</strong
          >{{ $t('content.privacy.s5.t8') }}
        </li>
        <li>
          <strong>{{ $t('content.privacy.s5.t9') }}</strong
          >{{ $t('content.privacy.s5.t10') }}
        </li>
      </ul>

      <h1>{{ $t('content.privacy.s6.t1') }}</h1>

      <p>{{ $t('content.privacy.s6.t2') }}</p>

      <ul>
        <li>{{ $t('content.privacy.s6.t3') }}</li>
        <li>{{ $t('content.privacy.s6.t4') }}</li>
        <li>{{ $t('content.privacy.s6.t5') }}</li>
      </ul>

      <h1>{{ $t('content.privacy.s7.t1') }}</h1>

      <ul>
        <li>{{ $t('content.privacy.s7.t2') }}</li>
        <li>{{ $t('content.privacy.s7.t3') }}</li>
        <li>{{ $t('content.privacy.s7.t4') }}</li>
        <li>{{ $t('content.privacy.s7.t5') }}</li>
      </ul>

      <h1>{{ $t('content.privacy.s8.t1') }}</h1>

      <p>{{ $t('content.privacy.s8.t2') }}</p>

      <ul>
        <li>{{ $t('content.privacy.s8.t3') }}</li>
        <li>{{ $t('content.privacy.s8.t4') }}</li>
        <li>{{ $t('content.privacy.s8.t5') }}</li>
        <li>{{ $t('content.privacy.s8.t6') }}</li>
        <li>{{ $t('content.privacy.s8.t7') }}</li>
      </ul>

      <p>
        {{ $t('content.privacy.s8.t8') }} <strong>{{ contactEmail }}</strong
        >{{ $t('content.privacy.s8.t9') }}
      </p>

      <h1>{{ $t('content.privacy.s9.t1') }}</h1>

      <p>
        <strong>{{ $t('content.privacy.s9.t2') }}</strong
        >{{ $t('content.privacy.s9.t3') }}
      </p>

      <p>
        <strong>{{ $t('content.privacy.s9.t4') }}</strong
        >{{ $t('content.privacy.s9.t5') }}
      </p>

      <p>
        <strong>{{ $t('content.privacy.s9.t6') }}</strong
        >{{ $t('content.privacy.s9.t7') }}
      </p>

      <p>
        <strong>{{ $t('content.privacy.s9.t8') }}</strong
        >{{ $t('content.privacy.s9.t9') }}
      </p>

      <h1>{{ $t('content.privacy.s10.t1') }}</h1>

      <p>{{ $t('content.privacy.s10.t2') }}</p>

      <ul>
        <li>{{ $t('content.privacy.s10.t3') }}</li>
        <li>{{ $t('content.privacy.s10.t4') }}</li>
        <li>{{ $t('content.privacy.s10.t5') }}</li>
      </ul>

      <p>{{ $t('content.privacy.s10.t6') }}</p>

      <h1>{{ $t('content.privacy.s11.t1') }}</h1>

      <p>
        {{ $t('content.privacy.s11.t2') }}
      </p>

      <h1>{{ $t('content.privacy.s12.t1') }}</h1>

      <p>
        {{ $t('content.privacy.s12.t2') }}
      </p>

      <p>
        {{ $t('content.privacy.s12.t3') }} <strong>{{ contactEmail }}</strong
        >{{ $t('content.privacy.s12.t5') }}
      </p>

      <p class="update-time">{{ $t('content.privacy.s12.t4') }}</p>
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
      margin: 2.5rem 0 1rem;
      color: var(--font-color);
      line-height: 1.3;

      &:first-child {
        margin-top: 1.5rem;
      }
    }

    h2 {
      font-size: 1.25rem;
      font-weight: 600;
      margin: 1.75rem 0 0.875rem;
      color: var(--font-color);
      line-height: 1.3;
    }

    p {
      margin: 1rem 0;
      text-align: justify;
    }

    a {
      color: var(--theme-color);
      text-decoration: none;
      font-weight: 500;
      border-bottom: 1px solid transparent;
      transition: all 0.3s ease;

      &:hover {
        border-bottom-color: var(--theme-color);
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
        margin: 2rem 0 0.85rem;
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
        margin: 1.75rem 0 0.75rem;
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
