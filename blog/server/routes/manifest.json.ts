interface SettingResponse {
  code: number;
  data: Record<string, string>;
}

export default defineEventHandler(async event => {
  try {
    // 服务端路由无法使用前端 auto-import，直接请求公开配置接口
    const config = useRuntimeConfig();
    const res = await $fetch<SettingResponse>('/settings/basic', {
      baseURL: config.public.apiUrl,
    });
    const basic = res.data || {};

    const manifest = {
      name: basic.title || 'FlecBlog',
      short_name: basic.title?.substring(0, 12) || 'Flec',
      description: basic.description || 'FlecBlog',
      theme_color: '#f7f7f7',
      background_color: '#ffffff',
      display: 'standalone',
      start_url: '/',
      icons: [
        {
          src: basic.favicon || '/favicon.ico',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: basic.favicon || '/favicon.ico',
          sizes: '512x512',
          type: 'image/png',
        },
      ],
    };

    setHeader(event, 'Content-Type', 'application/manifest+json');
    return manifest;
  } catch {
    return {
      name: 'FlecBlog',
      short_name: 'Flec',
      theme_color: '#f7f7f7',
      background_color: '#ffffff',
      display: 'standalone',
      start_url: '/',
      icons: [{ src: '/favicon.ico', sizes: '192x192', type: 'image/png' }],
    };
  }
});
