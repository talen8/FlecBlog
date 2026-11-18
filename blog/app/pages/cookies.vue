<script lang="ts" setup>
definePageMeta({
  showSidebar: false,
});

const { title } = usePageSeo({
  path: '/cookies',
  title: $t('content.cookies.title'),
  description: $t('content.cookies.description'),
});
</script>

<template>
  <div id="page">
    <div class="page-title">{{ title }}</div>

    <div class="content">
      <p>{{ $t('content.cookies.s1.t1') }}</p>

      <p>
        {{ $t('content.cookies.s1.t2') }}
      </p>

      <p>
        {{ $t('content.cookies.s1.t3') }}
        <router-link to="/privacy">{{ $t('content.cookies.s1.t4') }}</router-link
        >{{ $t('content.cookies.s1.t5') }}
      </p>

      <h1>{{ $t('content.cookies.s2.t1') }}</h1>

      <ul>
        <li><strong>refresh_token</strong>{{ $t('content.cookies.s2.t2') }}</li>
      </ul>

      <h1>{{ $t('content.cookies.s3.t1') }}</h1>

      <ul>
        <li><strong>theme</strong>{{ $t('content.cookies.s3.t2') }}</li>
        <li><strong>access_token</strong>{{ $t('content.cookies.s3.t3') }}</li>
        <li><strong>guest_info</strong>{{ $t('content.cookies.s3.t4') }}</li>
        <li><strong>comment_draft</strong>{{ $t('content.cookies.s3.t5') }}</li>
        <li><strong>flec:global-music</strong>{{ $t('content.cookies.s3.t6') }}</li>
        <li><strong>bindEmailSkipTime</strong>{{ $t('content.cookies.s3.t7') }}</li>
        <li><strong>ctx-tip</strong>{{ $t('content.cookies.s3.t8') }}</li>
      </ul>

      <p>
        {{ $t('content.cookies.s3.t9') }}
      </p>

      <h1>{{ $t('content.cookies.s4.t1') }}</h1>

      <p>
        <strong>{{ $t('content.cookies.s4.t2') }}</strong>
      </p>
      <p>{{ $t('content.cookies.s4.t3') }}</p>

      <p>
        <strong>{{ $t('content.cookies.s4.t4') }}</strong>
      </p>
      <p>{{ $t('content.cookies.s4.t5') }}</p>

      <p>
        <strong>{{ $t('content.cookies.s4.t6') }}</strong>
      </p>
      <p>{{ $t('content.cookies.s4.t7') }}</p>

      <p>
        <strong>{{ $t('content.cookies.s4.t8') }}</strong>
      </p>
      <p>{{ $t('content.cookies.s4.t9') }}</p>

      <h1>{{ $t('content.cookies.s5.t1') }}</h1>

      <ul>
        <li>
          <strong>{{ $t('content.cookies.s5.t2') }}</strong
          >{{ $t('content.cookies.s5.t3') }}
        </li>
        <li>
          <strong>{{ $t('content.cookies.s5.t4') }}</strong
          >{{ $t('content.cookies.s5.t5') }}
        </li>
        <li>
          <strong>{{ $t('content.cookies.s5.t6') }}</strong
          >{{ $t('content.cookies.s5.t7') }}
        </li>
        <li>
          <strong>{{ $t('content.cookies.s5.t8') }}</strong
          >{{ $t('content.cookies.s5.t9') }}
        </li>
      </ul>

      <blockquote>
        {{ $t('content.cookies.s5.t10') }}
        <router-link to="/privacy">{{ $t('content.cookies.s5.t11') }}</router-link
        >{{ $t('content.cookies.s5.t12') }}
      </blockquote>

      <h1>{{ $t('content.cookies.s6.t1') }}</h1>

      <p>
        <strong>{{ $t('content.cookies.s6.t2') }}</strong>
      </p>
      <p>
        {{ $t('content.cookies.s6.t3') }} <strong>F12</strong> {{ $t('content.cookies.s6.t4') }}
      </p>

      <p>
        <strong>{{ $t('content.cookies.s6.t5') }}</strong>
      </p>
      <ul>
        <li>{{ $t('content.cookies.s6.t6') }}</li>
        <li>
          {{ $t('content.cookies.s6.t7') }} <strong>Ctrl+Shift+Delete</strong
          >{{ $t('content.cookies.s6.mac') }} <strong>⌘+Shift+Delete</strong
          >{{ $t('content.cookies.s6.t8') }}
        </li>
      </ul>

      <p>
        <strong>{{ $t('content.cookies.s6.t9') }}</strong>
      </p>
      <ul>
        <li>{{ $t('content.cookies.s6.t10') }}</li>
        <li>{{ $t('content.cookies.s6.t11') }}</li>
        <li>{{ $t('content.cookies.s6.t12') }}</li>
        <li>{{ $t('content.cookies.s6.t13') }}</li>
      </ul>

      <blockquote>{{ $t('content.cookies.s6.t14') }}</blockquote>

      <h1>{{ $t('content.cookies.s7.t1') }}</h1>

      <p>
        <strong>{{ $t('content.cookies.s7.t2') }}</strong>
      </p>
      <p>
        {{ $t('content.cookies.s7.t3') }}
      </p>

      <p>
        <strong>{{ $t('content.cookies.s7.t4') }}</strong>
      </p>
      <p>
        {{ $t('content.cookies.s7.t5') }}
      </p>

      <p>
        <strong>{{ $t('content.cookies.s7.t6') }}</strong>
      </p>
      <p>
        {{ $t('content.cookies.s7.t7') }}
      </p>

      <p>
        <strong>{{ $t('content.cookies.s7.t8') }}</strong>
      </p>
      <p>
        {{ $t('content.cookies.s7.t9') }}
      </p>

      <h1>{{ $t('content.cookies.s8.t1') }}</h1>

      <p>{{ $t('content.cookies.s8.t2') }}</p>

      <ul>
        <li>{{ $t('content.cookies.s8.t3') }}</li>
        <li>{{ $t('content.cookies.s8.t4') }}</li>
        <li>{{ $t('content.cookies.s8.t5') }}</li>
      </ul>

      <p>{{ $t('content.cookies.s8.t6') }}</p>

      <p class="update-time">{{ $t('content.cookies.s8.t7') }}</p>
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

    ul,
    ol {
      padding-left: 2rem;
      margin: 1rem 0;

      li {
        margin: 0.5rem 0;
      }
    }

    ul {
      list-style: disc;
    }

    ol {
      list-style: decimal;
    }

    blockquote {
      margin: 1.5rem 0;
      padding: 0.75em 1.25em;
      background: var(--flec-heavy-bg);
      border-left: 4px solid var(--theme-color);
      border-radius: 0 6px 6px 0;
      font-size: 0.95em;
      color: var(--theme-meta-color);
      line-height: 1.7;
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

      ul,
      ol {
        li {
          font-size: 0.95rem;
        }
      }

      blockquote {
        font-size: 0.9em;
        padding: 0.65em 1.1em;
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

      ul,
      ol {
        padding-left: 1.5rem;

        li {
          margin: 0.4rem 0;
          font-size: 0.9rem;
        }
      }

      blockquote {
        font-size: 0.88em;
        padding: 0.65em 1em;
        margin: 1.25rem 0;
      }

      .update-time {
        font-size: 0.8rem;
      }
    }
  }
}
</style>
