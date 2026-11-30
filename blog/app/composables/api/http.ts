import { $fetch } from 'ofetch';
import type { FetchOptions } from 'ofetch';
import type { ApiResponse } from '../../../types/request';

type HttpMethod =
  'GET' | 'HEAD' | 'PATCH' | 'POST' | 'PUT' | 'DELETE' | 'CONNECT' | 'OPTIONS' | 'TRACE';

// 获取 API baseURL
const getBaseURL = () => useRuntimeConfig().public.apiUrl as string;

// Token 刷新状态
let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

// 刷新 Token
const doRefreshToken = async (): Promise<boolean> => {
  try {
    const res = await $fetch<ApiResponse<{ access_token: string }>>('/auth/refresh', {
      method: 'POST',
      baseURL: getBaseURL(),
      credentials: 'include', // 发送 Cookie
    });
    if (res.code === 0 && res.data) {
      setAccessToken(res.data.access_token);
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

/**
 * 通用 HTTP 请求封装（自动携带 token + 401 自动刷新 + 并发刷新防抖）
 * @param url - 请求路径
 * @param options - ofetch 选项，支持 method / params / body / headers 等
 * @returns 响应数据
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 通用请求封装，返回类型由调用方指定 */
async function apiRequest<T = any>(
  url: string,
  options: Omit<FetchOptions, 'method'> & { method?: HttpMethod; _retry?: boolean } = {}
): Promise<T> {
  const config = useRuntimeConfig();
  const headers: Record<string, string> = {
    ...((options.headers as Record<string, string>) || {}),
  };

  if (accessToken.value && url !== '/auth/refresh') {
    headers['Authorization'] = `Bearer ${accessToken.value}`;
  }

  try {
    const response = await $fetch<T>(url, {
      ...options,
      baseURL: config.public.apiUrl,
      headers,
      credentials: 'include', // 发送 Cookie
    } as any);

    // 后端返回 HTTP 200 但业务 code 非 0 时，视为错误
    if (
      response &&
      typeof response === 'object' &&
      'code' in response &&
      (response as any).code !== 0
    ) {
      const err = new Error() as any;
      err.data = response;
      throw err;
    }

    return response;
  } catch (error: any) {
    // 401 自动刷新 token
    if (error?.response?.status === 401 && !options._retry) {
      // 避免并发刷新
      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = doRefreshToken().finally(() => {
          isRefreshing = false;
        });
      }

      const success = await refreshPromise;
      if (success) {
        return apiRequest<T>(url, { ...options, _retry: true });
      }
      logoutUser();
    }
    const msgKey = error?.data?.message_key;
    const msg = error?.data?.message;
    if (!msgKey && !msg) console.error('请求失败:', error);
    error.message = msgKey && hasMessage(msgKey) ? $t(msgKey) : msg || $t('error.requestFailed');
    throw error;
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * GET 请求
 * @param url - 请求路径
 * @param options - 额外 ofetch 选项
 * @returns 响应数据
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 通用请求封装，返回类型由调用方指定 */
export async function get<T = any>(
  url: string,
  options: Omit<FetchOptions, 'method'> = {}
): Promise<T> {
  return await apiRequest<T>(url, { ...options, method: 'GET' });
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * POST 请求
 * @param url - 请求路径
 * @param body - 请求体
 * @param options - 额外 ofetch 选项
 * @returns 响应数据
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 通用请求封装，返回类型和请求体由调用方指定 */
export async function post<T = any>(
  url: string,
  body?: any,
  options: Omit<FetchOptions, 'method'> = {}
): Promise<T> {
  return await apiRequest<T>(url, { ...options, method: 'POST', body });
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * PUT 请求
 * @param url - 请求路径
 * @param body - 请求体
 * @param options - 额外 ofetch 选项
 * @returns 响应数据
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 通用请求封装，返回类型和请求体由调用方指定 */
export async function put<T = any>(
  url: string,
  body?: any,
  options: Omit<FetchOptions, 'method'> = {}
): Promise<T> {
  return await apiRequest<T>(url, { ...options, method: 'PUT', body });
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * PATCH 请求
 * @param url - 请求路径
 * @param body - 请求体
 * @param options - 额外 ofetch 选项
 * @returns 响应数据
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 通用请求封装，返回类型和请求体由调用方指定 */
export async function patch<T = any>(
  url: string,
  body?: any,
  options: Omit<FetchOptions, 'method'> = {}
): Promise<T> {
  return await apiRequest<T>(url, { ...options, method: 'PATCH', body });
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * DELETE 请求
 * @param url - 请求路径
 * @param options - 额外 ofetch 选项
 * @returns 响应数据
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 通用请求封装，返回类型由调用方指定 */
export async function del<T = any>(
  url: string,
  options: Omit<FetchOptions, 'method'> = {}
): Promise<T> {
  return await apiRequest<T>(url, { ...options, method: 'DELETE' });
}
/* eslint-enable @typescript-eslint/no-explicit-any */
