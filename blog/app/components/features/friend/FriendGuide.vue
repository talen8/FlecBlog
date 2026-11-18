<script lang="ts" setup>
import type { FriendApplyRequest } from '~~/types';
const activeTab = ref<'yaml' | 'json' | 'html' | 'table'>('yaml');
const activeApplyTab = ref<'form' | 'format1' | 'format2'>('format1');
const toast = useToast();
const { basicConfig } = useSysConfig();
const { themeConfig } = useTheme();
const isLoggedIn = useAuth();
const { open: openLogin } = useLoginModal();

const contactEmail = computed(() => basicConfig.value.author_email || '');
const requestURL = useRequestURL();

const siteConfig = computed(() => ({
  name: basicConfig.value.title,
  link: requestURL.origin,
  avatar: basicConfig.value.favicon,
  description: themeConfig.value.slogan,
  screenshot: themeConfig.value.screenshot,
}));

// 复制到剪贴板
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success($t('common.copiedToClipboard'));
  } catch (err) {
    console.error('复制失败:', err);
    toast.error($t('common.copyFailed'));
  }
};

// 站点信息模板 - 使用配置对象动态生成（仅包含非空字段）
const siteTemplates = computed(() => {
  const { name, link, avatar, description, screenshot } = siteConfig.value;

  // YAML 格式 - 动态生成
  const yamlLines = [];
  if (name) yamlLines.push(`- name: ${name}`);
  if (link) yamlLines.push(`  link: ${link}`);
  if (avatar) yamlLines.push(`  avatar: ${avatar}`);
  if (description) yamlLines.push(`  descr: ${description}`);
  if (screenshot) yamlLines.push(`  screenshot: ${screenshot}`);

  // JSON 格式 - 动态生成
  const jsonObj: Record<string, string> = {};
  if (name) jsonObj.title = name;
  if (avatar) jsonObj.avatar = avatar;
  if (link) jsonObj.url = link;
  if (description) jsonObj.description = description;
  if (screenshot) jsonObj.screenshot = screenshot;

  return {
    yaml: yamlLines.join('\n'),
    json: JSON.stringify(jsonObj, null, 4),
    html: `<a href="${link}">${name}</a>`,
  };
});

// 申请模板
const applyTemplates = {
  yaml: `\`\`\`yml
- name:
  link:
  avatar:
  descr:
  screenshot:
\`\`\``,
  text: `\`\`\`text
${$t('content.friend-guide.applyTemplate.t1')}
${$t('content.friend-guide.applyTemplate.t2')}
${$t('content.friend-guide.applyTemplate.t3')}
${$t('content.friend-guide.applyTemplate.t4')}
${$t('content.friend-guide.applyTemplate.t5')}
\`\`\``,
};

// 复制站点信息
const copySiteInfo = (type: 'yaml' | 'json' | 'html') => copyToClipboard(siteTemplates.value[type]);

// 快速提交到评论框
const quickSubmit = (format: 'yaml' | 'text') => fillComment(applyTemplates[format]);

// 表单申请相关状态
const showForm = ref(false);
const { submitting: formSubmitting, apply } = useFriendApply();
const formData = ref<FriendApplyRequest>({
  name: '',
  url: '',
  description: '',
  avatar: '',
  screenshot: '',
});

// 显示申请表单
const showApplyForm = () => {
  showForm.value = true;
};

// 提交申请表单
const submitApplyForm = async () => {
  try {
    await apply(formData.value);
    toast.success($t('friend.applied'));

    // 关闭弹窗（表单会被watch自动重置）
    showForm.value = false;
  } catch (error: unknown) {
    console.error('申请失败:', error);
    toast.error((error as Error).message);
  }
};

// 监听弹窗关闭，重置表单数据
watch(showForm, newValue => {
  if (!newValue) {
    // 弹窗关闭时重置表单数据
    formData.value = {
      name: '',
      url: '',
      description: '',
      avatar: '',
      screenshot: '',
    };
  }
});
</script>

<template>
  <!-- 免责声明 -->
  <details class="fold">
    <summary>{{ $t('content.friend-guide.notice.t1') }}</summary>
    <div class="fold-content">
      <p>
        {{ $t('content.friend-guide.notice.t2') }}
      </p>
      <p>{{ $t('content.friend-guide.notice.t3') }}</p>
      <ol>
        <li>{{ $t('content.friend-guide.notice.t4') }}</li>
        <li>{{ $t('content.friend-guide.notice.t5') }}</li>
      </ol>
      <p>{{ $t('content.friend-guide.notice.t6') }}</p>
      <ol>
        <li>{{ $t('content.friend-guide.notice.t7') }}</li>
        <li>{{ $t('content.friend-guide.notice.t8') }}</li>
        <li>{{ $t('content.friend-guide.notice.t9') }}</li>
        <li>{{ $t('content.friend-guide.notice.t10') }}</li>
        <li>{{ $t('content.friend-guide.notice.t11') }}</li>
      </ol>
      <p>
        {{ $t('content.friend-guide.notice.t12') }}
        <a v-if="contactEmail" :href="`mailto:${contactEmail}`" class="highlight">{{
          contactEmail
        }}</a>
        <span v-else>{{ $t('content.friend-guide.notice.t14') }}</span
        >{{ $t('content.friend-guide.notice.t13') }}
      </p>
    </div>
  </details>

  <!-- 互链规则 -->
  <h3>{{ $t('friend.mutualRules') }}</h3>
  <ol>
    <li>
      {{ $t('friend.rule1Prefix') }}
      <span class="highlight">{{ $t('friend.rule1Highlight1') }}</span>
      {{ $t('friend.rule1Middle') }}
      <span class="highlight">{{ $t('friend.rule1Highlight2') }}</span
      >{{ $t('friend.rule1Suffix') }}
    </li>
    <li>{{ $t('friend.rule2') }}</li>
    <li>
      {{ $t('friend.rule3Prefix') }}
      <span class="highlight">{{ $t('friend.rule3Highlight') }}</span>
      {{ $t('friend.rule3Suffix') }}
    </li>
    <li>
      {{ $t('friend.rule4Prefix') }}
      <span class="highlight">{{ $t('friend.rule4Highlight') }}</span
      >{{ $t('friend.rule4Suffix') }}
    </li>
  </ol>

  <!-- 添加本站 -->
  <h3>{{ $t('friend.addSite') }}</h3>

  <div class="tabs">
    <div class="tab-buttons">
      <button :class="{ active: activeTab === 'yaml' }" @click="activeTab = 'yaml'">YAML</button>
      <button :class="{ active: activeTab === 'json' }" @click="activeTab = 'json'">JSON</button>
      <button :class="{ active: activeTab === 'html' }" @click="activeTab = 'html'">HTML</button>
      <button :class="{ active: activeTab === 'table' }" @click="activeTab = 'table'">
        {{ $t('friend.general') }}
      </button>
    </div>

    <div class="tab-content">
      <div v-show="activeTab === 'yaml'" class="code-block">
        <button class="copy-btn" @click="copySiteInfo('yaml')">{{ $t('common.copy') }}</button>
        <pre><code>{{ siteTemplates.yaml }}</code></pre>
      </div>

      <div v-show="activeTab === 'json'" class="code-block">
        <button class="copy-btn" @click="copySiteInfo('json')">{{ $t('common.copy') }}</button>
        <pre><code>{{ siteTemplates.json }}</code></pre>
      </div>

      <div v-show="activeTab === 'html'" class="code-block">
        <button class="copy-btn" @click="copySiteInfo('html')">{{ $t('common.copy') }}</button>
        <pre><code>&lt;a href="{{ siteConfig.link }}"&gt;{{ siteConfig.name }}&lt;/a&gt;</code></pre>
      </div>

      <div v-show="activeTab === 'table'" class="table-content">
        <table>
          <tbody>
            <tr v-if="siteConfig.name">
              <td>{{ $t('friend.fieldSiteName') }}</td>
              <td>{{ siteConfig.name }}</td>
            </tr>
            <tr v-if="siteConfig.link">
              <td>{{ $t('friend.fieldSiteLink') }}</td>
              <td>{{ siteConfig.link }}</td>
            </tr>
            <tr v-if="siteConfig.avatar">
              <td>{{ $t('friend.fieldSiteIcon') }}</td>
              <td>{{ siteConfig.avatar }}</td>
            </tr>
            <tr v-if="siteConfig.description">
              <td>{{ $t('friend.fieldSiteDesc') }}</td>
              <td>{{ siteConfig.description }}</td>
            </tr>
            <tr v-if="siteConfig.screenshot">
              <td>{{ $t('friend.fieldSiteScreenshot') }}</td>
              <td>{{ siteConfig.screenshot }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- 快速申请 -->
  <h3>{{ $t('friend.quickApply') }}</h3>

  <div class="tabs">
    <div class="tab-buttons">
      <button :class="{ active: activeApplyTab === 'format1' }" @click="activeApplyTab = 'format1'">
        {{ $t('friend.formatOne') }}
      </button>
      <button :class="{ active: activeApplyTab === 'format2' }" @click="activeApplyTab = 'format2'">
        {{ $t('friend.formatTwo') }}
      </button>
      <button :class="{ active: activeApplyTab === 'form' }" @click="activeApplyTab = 'form'">
        {{ $t('friend.formApplyTab') }}
      </button>
    </div>

    <div class="tab-content">
      <div v-show="activeApplyTab === 'format1'" class="apply-format">
        <div class="code-block">
          <pre><code>- name: {{ $t('friend.yamlName') }}
  link: {{ $t('friend.yamlLink') }}
  avatar: {{ $t('friend.yamlAvatar') }}
  descr: {{ $t('friend.yamlDescr') }}
  screenshot: {{ $t('friend.yamlScreenshot') }}</code></pre>
        </div>
        <button class="submit-btn" @click="quickSubmit('yaml')">
          {{ $t('friend.quickSubmit') }}
        </button>
      </div>

      <div v-show="activeApplyTab === 'format2'" class="apply-format">
        <div class="code-block">
          <pre><code>{{ $t('friend.textName') }}
{{ $t('friend.textLink') }}
{{ $t('friend.textAvatar') }}
{{ $t('friend.textDescr') }}
{{ $t('friend.textScreenshot') }}</code></pre>
        </div>
        <button class="submit-btn" @click="quickSubmit('text')">
          {{ $t('friend.quickSubmit') }}
        </button>
      </div>

      <div v-show="activeApplyTab === 'form'" class="apply-format">
        <div class="form-apply-content">
          <div>
            <p class="title">{{ $t('friend.recommendForm') }}</p>
            <p>{{ $t('friend.formApplyIntro') }}</p>
            <p>
              {{ $t('friend.applyRequiresLogin')
              }}<b>{{ $t('friend.applyRequiresLoginHighlight') }}</b
              >{{ $t('friend.applyRequiresLoginSuffix') }}
            </p>
          </div>
          <ClientOnly>
            <button v-if="isLoggedIn" class="submit-btn" @click="showApplyForm">
              {{ $t('friend.formSubmit') }}
            </button>
            <button v-else class="submit-btn" @click="openLogin">
              {{ $t('auth.registerLogin') }}
            </button>
          </ClientOnly>
        </div>
      </div>
    </div>
  </div>

  <!-- 友链申请表单弹窗 -->
  <UiBaseDialog
    v-model="showForm"
    :title="$t('friend.applyTitle')"
    :confirm-text="$t('friend.submitApplication')"
    :loading="formSubmitting"
    @confirm="submitApplyForm"
  >
    <form @submit.prevent="submitApplyForm">
      <div class="form-group">
        <label for="site-name">{{ $t('form.siteNameRequired') }}</label>
        <input
          id="site-name"
          v-model="formData.name"
          type="text"
          :placeholder="$t('friend.siteNamePlaceholder')"
          required
          maxlength="50"
        />
      </div>

      <div class="form-group">
        <label for="site-url">{{ $t('form.websiteRequired') }}</label>
        <input
          id="site-url"
          v-model="formData.url"
          type="url"
          placeholder="https://example.com"
          required
        />
      </div>

      <div class="form-group">
        <label for="site-description">{{ $t('form.siteDescriptionRequired') }}</label>
        <textarea
          id="site-description"
          v-model="formData.description"
          :placeholder="$t('friend.siteDescPlaceholder')"
          required
          maxlength="500"
          rows="3"
        />
      </div>

      <div class="form-group">
        <label for="site-avatar">{{ $t('form.siteAvatarRequired') }}</label>
        <input
          id="site-avatar"
          v-model="formData.avatar"
          type="url"
          :placeholder="$t('friend.siteAvatarPlaceholder')"
          required
        />
      </div>

      <div class="form-group">
        <label for="site-screenshot">{{ $t('friend.fieldScreenshot') }}</label>
        <input
          id="site-screenshot"
          v-model="formData.screenshot"
          type="url"
          :placeholder="$t('friend.siteScreenshotPlaceholder')"
        />
      </div>
    </form>
  </UiBaseDialog>
</template>

<style lang="scss" scoped>
@use '@/assets/css/mixins' as *;

// 标题
h3 {
  font-size: 1.5rem;
  margin-top: 2rem;
  margin-bottom: 0.75rem;
  font-weight: 600;
  line-height: 1.3;
  scroll-margin-top: 80px; // 锚点跳转偏移
  position: relative;
}

// 有序列表
ol {
  list-style-type: decimal;
}

// 高亮文本
.highlight {
  color: var(--theme-color);
  font-weight: 500;
}

// 折叠面板
.fold {
  @extend .cardHover;
  margin-bottom: 25px;
  overflow: hidden;

  summary {
    padding: 8px 16px;
    font-weight: 700;
    color: var(--font-color);
    cursor: pointer;
  }

  .fold-content {
    padding: 0 16px 16px 16px;
  }
}

// 选项卡
.tabs {
  @extend .cardHover;
  padding: 12px;

  .tab-buttons {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--flec-heavy-bg);

    button {
      padding: 6px 14px;
      background: transparent;
      border: none;
      border-radius: 4px;
      color: var(--theme-meta-color);
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: var(--flec-heavy-bg);
      }

      &.active {
        color: var(--font-light-color);
        background: var(--theme-color);
      }
    }
  }

  .tab-content {
    .code-block {
      position: relative;
      background: var(--flec-heavy-bg);
      border-radius: 4px;

      .copy-btn {
        position: absolute;
        top: 8px;
        right: 8px;
        padding: 4px 10px;
        background: var(--flec-card-bg);
        border-radius: 4px;
        color: var(--theme-meta-color);
        font-size: 0.85rem;
        cursor: pointer;
        transition: opacity 0.2s;

        &:hover {
          opacity: 0.8;
        }
      }

      pre {
        margin: 0;
        padding: 16px;
        padding-top: 12px;
        overflow-x: auto;
        scrollbar-width: none; // Firefox
        -ms-overflow-style: none; // IE 10+

        &::-webkit-scrollbar {
          display: none; // Chrome, Safari, Edge
        }

        code {
          color: var(--font-color);
          font-family: 'Consolas', 'Monaco', monospace;
          font-size: 0.85rem;
          line-height: 1.6;
        }
      }
    }

    .table-content {
      background: var(--flec-heavy-bg);
      border-radius: 4px;
      overflow: hidden;

      table {
        width: 100%;
        border-collapse: collapse;

        tr {
          &:not(:last-child) td {
            border-bottom: 1px solid var(--flec-card-bg);
          }
        }

        td {
          padding: 10px 12px;
          font-size: 0.9rem;

          &:first-child {
            width: 1%;
            white-space: nowrap;
            font-weight: 600;
            color: var(--font-color);
          }

          &:last-child {
            color: var(--theme-meta-color);
            word-break: break-all;
          }
        }
      }
    }
  }
}

// 快速申请
.apply-format {
  .code-block {
    margin-bottom: 16px;
  }

  .submit-btn {
    padding: 10px 24px;
    background: var(--theme-color);
    border: none;
    border-radius: 4px;
    color: var(--font-light-color);
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
    transition: opacity 0.2s;

    &:hover {
      opacity: 0.9;
    }
  }
}

// 响应式设计
@media screen and (max-width: 1024px) {
  h3 {
    font-size: 1.35rem;
    margin-top: 1.75rem;
  }

  ol {
    font-size: 0.95rem;

    li {
      margin: 0.5rem 0;
    }
  }

  .tabs {
    padding: 11px;

    .tab-buttons {
      button {
        padding: 5.5px 13px;
        font-size: 0.875rem;
      }
    }

    .tab-content {
      .code-block {
        pre {
          padding: 14px;
          scrollbar-width: none;
          -ms-overflow-style: none;

          &::-webkit-scrollbar {
            display: none;
          }

          code {
            font-size: 0.825rem;
          }
        }

        .copy-btn {
          font-size: 0.825rem;
          padding: 4px 9px;
        }
      }

      .table-content {
        table {
          td {
            padding: 9px 11px;
            font-size: 0.875rem;
          }
        }
      }
    }
  }

  .apply-format {
    .submit-btn {
      padding: 9px 22px;
      font-size: 0.925rem;
    }
  }
}

@media screen and (max-width: 768px) {
  h3 {
    font-size: 1.25rem;
    margin-top: 1.5rem;
    margin-bottom: 0.65rem;
  }

  ol {
    font-size: 0.9rem;
    padding-left: 1.5rem;

    li {
      margin: 0.4rem 0;
    }
  }

  .highlight {
    font-size: 0.9rem;
  }

  .fold {
    margin-bottom: 20px;

    summary {
      padding: 7px 14px;
      font-size: 0.95rem;
    }

    .fold-content {
      padding: 0 14px 14px 14px;
      font-size: 0.9rem;

      p,
      ol,
      li {
        font-size: 0.9rem;
      }
    }
  }

  .tabs {
    padding: 10px;

    .tab-buttons {
      flex-wrap: wrap;
      gap: 6px;
      padding-bottom: 10px;

      button {
        padding: 5px 12px;
        font-size: 0.85rem;
      }
    }

    .tab-content {
      .code-block {
        pre {
          padding: 12px;
          padding-top: 10px;
          scrollbar-width: none;
          -ms-overflow-style: none;

          &::-webkit-scrollbar {
            display: none;
          }

          code {
            font-size: 0.8rem;
            line-height: 1.5;
          }
        }

        .copy-btn {
          font-size: 0.8rem;
          padding: 3.5px 8px;
          top: 6px;
          right: 6px;
        }
      }

      .table-content {
        table {
          td {
            padding: 8px 10px;
            font-size: 0.85rem;

            &:first-child {
              width: 80px;
              font-size: 0.85rem;
            }

            &:last-child {
              font-size: 0.82rem;
            }
          }
        }
      }
    }
  }

  .apply-format {
    .code-block {
      margin-bottom: 14px;
    }

    .submit-btn {
      padding: 8px 20px;
      font-size: 0.9rem;
    }
  }
}

// 表单申请内容样式
.form-apply-content {
  .title {
    font-size: 1.3rem;
    font-weight: 600;
  }

  p {
    color: var(--font-color);
    margin-bottom: 16px;
    font-size: 1rem;
    line-height: 1.6;
  }
}

// 表单样式（用于BaseDialog内部）

.form-group {
  margin-bottom: 20px;

  label {
    display: block;
    margin-bottom: 8px;
    color: var(--font-color);
    font-weight: 500;
    font-size: 0.95rem;
  }

  input,
  textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid var(--flec-border);
    border-radius: 6px;
    background: var(--flec-card-bg);
    color: var(--font-color);
    font-size: 0.95rem;
    transition: border-color 0.2s ease;
    box-sizing: border-box;

    &:focus {
      outline: none;
      border-color: var(--theme-color);
      box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
    }

    &::placeholder {
      color: var(--theme-meta-color);
    }
  }

  textarea {
    resize: vertical;
    min-height: 80px;
    font-family: inherit;
  }
}
</style>
