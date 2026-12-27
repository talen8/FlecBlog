export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  future: {
    compatibilityVersion: 4,
  },

  experimental: {
    defaults: {
      nuxtLink: {
        prefetchOn: { interaction: true, visibility: false },
      },
    },
  },

  // 启用 SSR
  ssr: true,

  // 内联 SSR 样式到 HTML
  features: {
    inlineStyles: true,
  },

  // 应用配置
  app: {
    head: {
      script: [
        {
          innerHTML: `
            (function() {
              var theme = localStorage.getItem('theme');
              var isDark = theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
              document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
            })();
          `,
          type: 'text/javascript',
          tagPosition: 'head',
        },
      ],
    },
  },

  // 模块
  modules: [
    '@vueuse/nuxt',
    '@nuxt/image',
    '@nuxtjs/seo',
    '@vite-pwa/nuxt',
    [
      '@nuxtjs/critters',
      {
        config: {
          preload: 'swap',
          inlineFonts: false,
          pruneSource: false,
        },
      },
    ],
  ],

  // CSS 配置：基础排版样式在前，主题样式在后以便覆盖
  css: [
    'remixicon/fonts/remixicon.css',
    '@/assets/css/base.css',
    '@/assets/css/prose.css',
    '@/assets/css/color.css',
    '@/assets/css/global.scss',
  ],

  // SEO 配置
  site: {
    url: '',
  },

  // Sitemap 配置
  sitemap: {
    strictNuxtContentPaths: true,
  },

  // Robots 配置
  robots: {
    allow: '/',
  },

  // 禁用 OG Image 自动生成
  ogImage: {
    enabled: false,
  },

  // 关闭 public/ 元数据文件自动注入
  seo: {
    metaDataFiles: false,
  },

  // 运行时配置
  runtimeConfig: {
    public: {
      apiUrl:
        process.env.NUXT_PUBLIC_API_URL ??
        (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8080/api/v1'),
      appVersion: process.env.FLECBLOG_VERSION || '1.0.0',
    },
  },

  // PWA 配置
  pwa: {
    registerType: 'autoUpdate',
    manifest: false, // 使用自定义的动态 manifest
    workbox: {
      navigateFallback: '/favicon.ico',
      navigateFallbackAllowlist: [/$^/],
      globPatterns: ['**/*.{js,css,png,ico,webp,woff,woff2}'],
      globIgnores: ['**/remixicon*.svg'],
      maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      runtimeCaching: [
        {
          urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
          handler: 'CacheFirst',
          options: {
            cacheName: 'images',
            expiration: {
              maxEntries: 100,
              maxAgeSeconds: 60 * 60 * 24 * 30, // 30 天
            },
          },
        },
      ],
    },
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600, // 每小时检查更新
    },
    devOptions: {
      enabled: true,
      type: 'module',
      navigateFallbackAllowlist: [/$^/],
    },
  },

  // Vite 配置
  vite: {
    // Vite 7 CJS 需逐个预构建转 ESM
    optimizeDeps: {
      include: [
        'highlight.js/lib/core',
        'highlight.js/lib/languages/javascript',
        'highlight.js/lib/languages/typescript',
        'highlight.js/lib/languages/python',
        'highlight.js/lib/languages/go',
        'highlight.js/lib/languages/java',
        'highlight.js/lib/languages/sql',
        'highlight.js/lib/languages/xml',
        'highlight.js/lib/languages/css',
        'highlight.js/lib/languages/json',
        'highlight.js/lib/languages/yaml',
        'highlight.js/lib/languages/markdown',
        'highlight.js/lib/languages/bash',
        'highlight.js/lib/languages/shell',
        'highlight.js/lib/languages/dockerfile',
        'highlight.js/lib/languages/diff',
        'markdown-it',
        'markdown-it-anchor',
        'markdown-it-task-lists',
        'markdown-it-mark',
        'markdown-it-link-attributes',
        'markdown-it-kbd',
        'markdown-it-sub',
        'markdown-it-sup',
        'markdown-it-plugin-underline',
        '@traptitech/markdown-it-katex',
      ],
    },
    build: {
      rollupOptions: {
        output: {
          // 细粒度的代码分割策略
          manualChunks(id) {
            // 核心框架（首屏必需）
            if (id.includes('node_modules/vue/') || id.includes('node_modules/@vue/')) {
              return 'vue-core';
            }
            if (id.includes('node_modules/vue-router')) {
              return 'vue-router';
            }

            // 日期处理库
            if (id.includes('node_modules/dayjs')) {
              return 'dayjs';
            }

            // Markdown 渲染生态
            if (
              id.includes('node_modules/markdown-it') ||
              id.includes('node_modules/dompurify') ||
              id.includes('node_modules/isomorphic-dompurify')
            ) {
              return 'markdown-renderer';
            }

            // KaTeX 数学公式渲染
            if (id.includes('node_modules/katex')) {
              return 'katex';
            }

            // 代码高亮（较大，独立分割）
            if (id.includes('node_modules/highlight.js')) {
              return 'highlight';
            }

            // VueUse 工具库
            if (id.includes('node_modules/@vueuse')) {
              return 'vueuse';
            }
          },
        },
      },
      // 调整 chunk 大小警告阈值
      chunkSizeWarningLimit: 600,
      // CSS 代码分割
      cssCodeSplit: true,
      // 关闭生产环境 sourcemap
      sourcemap: false,
      cssMinify: true,
    },
  },

  // 路由配置
  router: {
    options: {
      scrollBehaviorType: 'smooth',
    },
  },

  // 路由规则
  routeRules: {
    '/oauth/**': { sitemap: false },
    '/profile': { sitemap: false },
    '/notifications': { sitemap: false },
    '/feedback': { sitemap: false },
    '/subscribe': { sitemap: false },
  },
});
