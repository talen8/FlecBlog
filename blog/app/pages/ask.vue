<script lang="ts" setup>
const { basicConfig } = useSysConfig();

const contactEmail = computed(() => basicConfig.value.author_email || '');

definePageMeta({
  showSidebar: false,
});

const { title } = usePageSeo({
  path: '/ask',
  title: $t('content.ask.title'),
  description: $t('content.ask.description'),
});
</script>

<template>
  <div id="page">
    <div class="page-title">{{ title }}</div>

    <div class="content">
      <p>{{ $t('content.ask.intro.t1') }}</p>
      <p>{{ $t('content.ask.intro.t2') }}</p>
      <blockquote>
        <strong>{{ $t('content.ask.intro.t3') }}</strong
        >{{ $t('content.ask.intro.t4') }}
      </blockquote>
      <h1>{{ $t('content.ask.why.t1') }}</h1>
      <p>{{ $t('content.ask.why.t2') }}</p>
      <ul>
        <li>{{ $t('content.ask.why.t3') }}</li>
        <li>{{ $t('content.ask.why.t4') }}</li>
        <li>{{ $t('content.ask.why.t5') }}</li>
        <li>{{ $t('content.ask.why.t6') }}</li>
      </ul>
      <p>{{ $t('content.ask.why.t7') }}</p>
      <ul>
        <li>{{ $t('content.ask.why.t8') }}</li>
        <li>{{ $t('content.ask.why.t9') }}</li>
        <li>{{ $t('content.ask.why.t10') }}</li>
        <li>{{ $t('content.ask.why.t11') }}</li>
      </ul>
      <h1>{{ $t('content.ask.prepare.t1') }}</h1>
      <p>{{ $t('content.ask.prepare.t2') }}</p>
      <h2>{{ $t('content.ask.prepare.t3') }}</h2>
      <p>{{ $t('content.ask.prepare.t4') }}</p>
      <ul>
        <li>{{ $t('content.ask.prepare.t5') }}</li>
        <li>{{ $t('content.ask.prepare.t6') }}</li>
        <li>{{ $t('content.ask.prepare.t7') }}</li>
        <li>{{ $t('content.ask.prepare.t8') }}</li>
        <li>{{ $t('content.ask.prepare.t9') }}</li>
      </ul>
      <blockquote>{{ $t('content.ask.prepare.t10') }}</blockquote>
      <h2>{{ $t('content.ask.prepare.t11') }}</h2>
      <ul>
        <li>{{ $t('content.ask.prepare.t12') }}</li>
        <li>{{ $t('content.ask.prepare.t13') }}</li>
        <li>{{ $t('content.ask.prepare.t14') }}</li>
      </ul>
      <h2>{{ $t('content.ask.prepare.t15') }}</h2>
      <ul>
        <li>{{ $t('content.ask.prepare.t16') }}</li>
        <li>{{ $t('content.ask.prepare.t17') }}</li>
        <li>{{ $t('content.ask.prepare.t18') }}</li>
      </ul>
      <h1>{{ $t('content.ask.good-question.t1') }}</h1>
      <h2>{{ $t('content.ask.good-question.t2') }}</h2>
      <p>
        <strong>{{ $t('content.ask.good-question.t3') }}</strong
        >{{ $t('content.ask.good-question.t4') }}
      </p>
      <ul>
        <li>{{ $t('content.ask.good-question.t5') }}</li>
        <li>{{ $t('content.ask.good-question.t6') }}</li>
        <li>{{ $t('content.ask.good-question.t7') }}</li>
      </ul>
      <p>
        <strong>{{ $t('content.ask.good-question.t8') }}</strong
        >{{ $t('content.ask.good-question.t9') }}
      </p>
      <ul>
        <li>{{ $t('content.ask.good-question.t10') }}</li>
        <li>{{ $t('content.ask.good-question.t11') }}</li>
        <li>{{ $t('content.ask.good-question.t12') }}</li>
        <li>{{ $t('content.ask.good-question.t13') }}</li>
      </ul>
      <h2>{{ $t('content.ask.good-question.t14') }}</h2>
      <p>{{ $t('content.ask.good-question.t15') }}</p>
      <ul>
        <li>
          <strong>{{ $t('content.ask.good-question.t16') }}</strong
          >{{ $t('content.ask.good-question.t17') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.good-question.t18') }}</strong
          >{{ $t('content.ask.good-question.t19') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.good-question.t20') }}</strong
          >{{ $t('content.ask.good-question.t21') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.good-question.t22') }}</strong
          >{{ $t('content.ask.good-question.t23') }}
        </li>
      </ul>
      <h2>{{ $t('content.ask.good-question.t24') }}</h2>
      <p>
        <strong>{{ $t('content.ask.good-question.t25') }}</strong
        >{{ $t('content.ask.good-question.t26') }}
      </p>
      <p>{{ $t('content.ask.good-question.t27') }}</p>
      <p>
        <strong>{{ $t('content.ask.good-question.t28') }}</strong
        >{{ $t('content.ask.good-question.t29') }}
      </p>
      <p>{{ $t('content.ask.good-question.t30') }}</p>
      <blockquote>{{ $t('content.ask.good-question.t31') }}</blockquote>
      <h2>{{ $t('content.ask.good-question.t32') }}</h2>
      <ul>
        <li>{{ $t('content.ask.good-question.t33') }}</li>
        <li>{{ $t('content.ask.good-question.t34') }}</li>
        <li>{{ $t('content.ask.good-question.t35') }}</li>
        <li>{{ $t('content.ask.good-question.t36') }}</li>
      </ul>
      <h1>{{ $t('content.ask.channel.t1') }}</h1>
      <ul>
        <li>{{ $t('content.ask.channel.t2') }}</li>
        <li>{{ $t('content.ask.channel.t3', { email: contactEmail }) }}</li>
        <li>{{ $t('content.ask.channel.t4') }}</li>
      </ul>
      <h1>{{ $t('content.ask.etiquette.t1') }}</h1>
      <p>
        <strong>{{ $t('content.ask.etiquette.t2') }}</strong
        >{{ $t('content.ask.etiquette.t3') }}
      </p>
      <ul>
        <li>{{ $t('content.ask.etiquette.t4') }}</li>
        <li>{{ $t('content.ask.etiquette.t5') }}</li>
        <li>{{ $t('content.ask.etiquette.t6') }}</li>
        <li>{{ $t('content.ask.etiquette.t7') }}</li>
      </ul>
      <p>
        <strong>{{ $t('content.ask.etiquette.t8') }}</strong
        >{{ $t('content.ask.etiquette.t9') }}
      </p>
      <ul>
        <li>{{ $t('content.ask.etiquette.t10') }}</li>
        <li>{{ $t('content.ask.etiquette.t11') }}</li>
        <li>{{ $t('content.ask.etiquette.t12') }}</li>
      </ul>
      <p>
        <strong>{{ $t('content.ask.etiquette.t13') }}</strong
        >{{ $t('content.ask.etiquette.t14') }}
      </p>
      <ul>
        <li>{{ $t('content.ask.etiquette.t15') }}</li>
        <li>{{ $t('content.ask.etiquette.t16') }}</li>
        <li>{{ $t('content.ask.etiquette.t17') }}</li>
        <li>{{ $t('content.ask.etiquette.t18') }}</li>
      </ul>
      <h1>{{ $t('content.ask.examples.t1') }}</h1>
      <h2>{{ $t('content.ask.examples.t2') }}</h2>
      <p>
        <strong>{{ $t('content.ask.examples.t3') }}</strong
        >{{ $t('content.ask.examples.t4') }}
      </p>
      <p class="bad-example">{{ $t('content.ask.examples.t5') }}</p>
      <p>
        <strong>{{ $t('content.ask.examples.t6') }}</strong
        >{{ $t('content.ask.examples.t7') }}
      </p>
      <p>
        <strong>{{ $t('content.ask.examples.t8') }}</strong
        >{{ $t('content.ask.examples.t9') }}
      </p>
      <p class="good-example">{{ $t('content.ask.examples.t10') }}</p>
      <p>
        <strong>{{ $t('content.ask.examples.t11') }}</strong
        >{{ $t('content.ask.examples.t12') }}
      </p>
      <h2>{{ $t('content.ask.examples.t13') }}</h2>
      <p>
        <strong>{{ $t('content.ask.examples.t14') }}</strong
        >{{ $t('content.ask.examples.t15') }}
      </p>
      <p class="bad-example">{{ $t('content.ask.examples.t16') }}</p>
      <p>
        <strong>{{ $t('content.ask.examples.t17') }}</strong
        >{{ $t('content.ask.examples.t18') }}
      </p>
      <p>
        <strong>{{ $t('content.ask.examples.t19') }}</strong
        >{{ $t('content.ask.examples.t20') }}
      </p>
      <p class="good-example">{{ $t('content.ask.examples.t21') }}</p>
      <p>
        <strong>{{ $t('content.ask.examples.t22') }}</strong
        >{{ $t('content.ask.examples.t23') }}
      </p>
      <h2>{{ $t('content.ask.examples.t24') }}</h2>
      <p>
        <strong>{{ $t('content.ask.examples.t25') }}</strong
        >{{ $t('content.ask.examples.t26') }}
      </p>
      <p class="bad-example">{{ $t('content.ask.examples.t27') }}</p>
      <p>
        <strong>{{ $t('content.ask.examples.t28') }}</strong
        >{{ $t('content.ask.examples.t29') }}
      </p>
      <p>
        <strong>{{ $t('content.ask.examples.t30') }}</strong
        >{{ $t('content.ask.examples.t31') }}
      </p>
      <p class="good-example">{{ $t('content.ask.examples.t32') }}</p>
      <p>
        <strong>{{ $t('content.ask.examples.t33') }}</strong
        >{{ $t('content.ask.examples.t34') }}
      </p>
      <h1>{{ $t('content.ask.answers.t1') }}</h1>
      <h2>{{ $t('content.ask.answers.t2') }}</h2>
      <ul>
        <li>{{ $t('content.ask.answers.t3') }}</li>
        <li>{{ $t('content.ask.answers.t4') }}</li>
        <li>{{ $t('content.ask.answers.t5') }}</li>
        <li>{{ $t('content.ask.answers.t6') }}</li>
        <li>{{ $t('content.ask.answers.t7') }}</li>
      </ul>
      <h2>{{ $t('content.ask.answers.t8') }}</h2>
      <ul>
        <li>{{ $t('content.ask.answers.t9') }}</li>
        <li>{{ $t('content.ask.answers.t10') }}</li>
        <li>{{ $t('content.ask.answers.t11') }}</li>
      </ul>
      <h1>{{ $t('content.ask.off-topic.t1') }}</h1>
      <ul>
        <li>
          <strong>{{ $t('content.ask.off-topic.t2') }}</strong
          >{{ $t('content.ask.off-topic.t3') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.off-topic.t4') }}</strong
          >{{ $t('content.ask.off-topic.t5') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.off-topic.t6') }}</strong
          >{{ $t('content.ask.off-topic.t7') }}
        </li>
      </ul>
      <h1>{{ $t('content.ask.no-reply.t1') }}</h1>
      <p>{{ $t('content.ask.no-reply.t2') }}</p>
      <ul>
        <li>{{ $t('content.ask.no-reply.t3') }}</li>
        <li>{{ $t('content.ask.no-reply.t4') }}</li>
        <li>{{ $t('content.ask.no-reply.t5') }}</li>
        <li>{{ $t('content.ask.no-reply.t6') }}</li>
      </ul>
      <blockquote>{{ $t('content.ask.no-reply.t7') }}</blockquote>
      <h1>{{ $t('content.ask.notes.t1') }}</h1>
      <p>
        <strong>{{ $t('content.ask.notes.t2') }}</strong
        >{{ $t('content.ask.notes.t3') }}
      </p>
      <p>
        <strong>{{ $t('content.ask.notes.t4') }}</strong
        >{{ $t('content.ask.notes.t5', { email: contactEmail }) }}
      </p>
      <h1>{{ $t('content.ask.reading.t1') }}</h1>
      <p>{{ $t('content.ask.reading.t2') }}</p>
      <ul>
        <li>
          <a
            href="http://www.catb.org/~esr/faqs/smart-questions.html"
            target="_blank"
            rel="noopener noreferrer"
            >{{ $t('content.ask.reading.t3') }}</a
          >{{ $t('content.ask.reading.t4') }}
        </li>
        <li>
          <a
            href="https://github.com/ryanhanwu/How-To-Ask-Questions-The-Smart-Way"
            target="_blank"
            rel="noopener noreferrer"
            >{{ $t('content.ask.reading.t5') }}</a
          >{{ $t('content.ask.reading.t6') }}
        </li>
      </ul>
      <p>{{ $t('content.ask.reading.t7') }}</p>
      <h1>{{ $t('content.ask.summary.t1') }}</h1>
      <p>{{ $t('content.ask.summary.t2') }}</p>
      <ul>
        <li>
          <strong>{{ $t('content.ask.summary.t3') }}</strong
          >{{ $t('content.ask.summary.t4') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.summary.t5') }}</strong
          >{{ $t('content.ask.summary.t6') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.summary.t7') }}</strong
          >{{ $t('content.ask.summary.t8') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.summary.t9') }}</strong
          >{{ $t('content.ask.summary.t10') }}
        </li>
        <li>
          <strong>{{ $t('content.ask.summary.t11') }}</strong
          >{{ $t('content.ask.summary.t12') }}
        </li>
      </ul>
      <blockquote>{{ $t('content.ask.summary.t13') }}</blockquote>
      <p>{{ $t('content.ask.summary.t14') }}</p>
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

    .bad-example {
      padding: 0.75rem 1rem;
      background: rgba(255, 82, 82, 0.1);
      border-left: 3px solid #ff5252;
      margin: 0.5rem 0;
      font-style: italic;
    }

    .good-example {
      padding: 0.75rem 1rem;
      background: rgba(76, 175, 80, 0.1);
      border-left: 3px solid #4caf50;
      margin: 0.5rem 0;
      font-style: italic;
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

// 响应式设�?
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
        }
      }

      blockquote {
        padding: 0.65em 1em;
        margin: 1.25rem 0;
        font-size: 0.88rem;
      }

      .bad-example,
      .good-example {
        padding: 0.65rem 0.85rem;
        font-size: 0.88rem;
      }

      .update-time {
        font-size: 0.8rem;
      }
    }
  }
}
</style>
