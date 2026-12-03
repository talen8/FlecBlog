<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{
  error: NuxtError;
}>();

useSeoMeta({
  title:
    props.error.status === 404
      ? $t('error.notFound')
      : props.error.status === 500
        ? $t('error.serverError')
        : $t('error.title', { code: props.error.status ?? '' }),
  description: props.error.status === 404 ? $t('error.notFoundDescription') : props.error.message,
});

const handleError = () => {
  clearError({ redirect: '/' });
};

const goBack = () => {
  clearError();
  useRouter().back();
};

const errorInfo = computed(() => {
  if (props.error.status === 404) {
    return {
      code: '404',
      title: $t('error.notFound'),
      description: $t('error.notFoundDescription'),
    };
  }

  if (props.error.status === 500) {
    return {
      code: '500',
      title: $t('error.serverError'),
      description: $t('error.serverErrorDescription'),
    };
  }

  return {
    code: String(props.error.status),
    title: $t('error.genericError'),
    description: props.error.message || $t('error.unknownErrorDescription'),
  };
});
</script>

<template>
  <div class="error-page-wrapper">
    <div class="error-card">
      <div class="error-code">{{ errorInfo.code }}</div>
      <h1 class="error-title">{{ errorInfo.title }}</h1>
      <p class="error-description">{{ errorInfo.description }}</p>
      <div class="error-actions">
        <button class="btn btn-secondary" @click="goBack">
          <i class="ri-arrow-left-line" />
          {{ $t('nav.goBack') }}
        </button>
        <button class="btn btn-primary" @click="handleError">
          <i class="ri-home-line" />
          {{ $t('nav.backToHome') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.error-page-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  padding: 20px;
}

.error-card {
  background: #fff;
  border-radius: 12px;
  padding: 80px 60px;
  text-align: center;
  max-width: 540px;
  width: 100%;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.05),
    0 4px 12px rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.error-code {
  font-size: 7rem;
  font-weight: 300;
  line-height: 1;
  color: var(--theme-color);
  margin-bottom: 1.5rem;
  letter-spacing: -0.02em;
}

.error-title {
  font-size: 1.75rem;
  color: #333;
  margin: 0 0 1rem;
  font-weight: 500;
}

.error-description {
  font-size: 1rem;
  color: #888;
  margin: 0 0 2.5rem;
  line-height: 1.7;
}

.error-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  flex-wrap: wrap;

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 10px 20px;
    border: none;
    border-radius: 6px;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.2s ease;
    font-weight: 500;

    i {
      font-size: 1rem;
    }

    &.btn-primary {
      background: var(--theme-color);
      color: white;

      &:hover {
        /* 原 #3da0e3 相对 #49b1f5 为 S-14%、L-6%，非等比压暗，故用相对颜色语法 */
        background: hsl(from var(--theme-color) h calc(s - 14%) calc(l - 6%));
      }
    }

    &.btn-secondary {
      background: transparent;
      color: #666;
      border: 1px solid #e0e0e0;

      &:hover {
        border-color: var(--theme-color);
        color: var(--theme-color);
      }
    }
  }
}

@media screen and (max-width: 768px) {
  .error-card {
    padding: 50px 35px;
  }

  .error-code {
    font-size: 5rem;
  }

  .error-title {
    font-size: 1.5rem;
  }

  .error-description {
    font-size: 0.95rem;
  }

  .error-actions {
    flex-direction: column;

    .btn {
      width: 100%;
      justify-content: center;
    }
  }
}

@media (prefers-color-scheme: dark) {
  .error-page-wrapper {
    background: #0a0a0a;
  }

  .error-card {
    background: #141414;
    border-color: rgba(255, 255, 255, 0.06);
    box-shadow: none;
  }

  .error-code {
    color: var(--theme-color);
  }

  .error-title {
    color: #e0e0e0;
  }

  .error-description {
    color: #888;
  }

  .btn-secondary {
    color: #aaa;
    border-color: #333;

    &:hover {
      border-color: var(--theme-color);
      color: var(--theme-color);
    }
  }
}
</style>

<style lang="scss">
[data-theme='dark'] {
  .error-page-wrapper {
    background: #0a0a0a;
  }

  .error-card {
    background: #141414;
    border-color: rgba(255, 255, 255, 0.06);
    box-shadow: none;
  }

  .error-code {
    color: var(--theme-color);
  }

  .error-title {
    color: #e0e0e0;
  }

  .error-description {
    color: #888;
  }

  .btn-secondary {
    color: #aaa;
    border-color: #333;

    &:hover {
      border-color: var(--theme-color);
      color: var(--theme-color);
    }
  }
}
</style>
