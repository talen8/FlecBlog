import { computed, ref, watch, type Ref } from 'vue'
import { MessagePlugin, type FormInstanceFunctions, type PageInfo, type PaginationProps } from 'tdesign-vue-next'
import { getErrorMessage } from '@/api'
import type { PageQuery, PageResult } from '@/types'

/** 成功提示 */
export function notifySuccess(message: string): void {
  MessagePlugin.success(message)
}

/** 错误提示：自动从未知错误中提取用户可读文案 */
export function notifyError(error: unknown): void {
  const message = getErrorMessage(error)
  MessagePlugin.error(message)
}

/** 统一处理异步动作的忙碌标记与错误提示，错误在内部消化 */
export async function runWithFlag(flag: Ref<boolean>, task: () => Promise<void>): Promise<void> {
  flag.value = true
  try {
    await task()
  } catch (error) {
    notifyError(error)
  } finally {
    flag.value = false
  }
}

/** 校验表单；失败时提示并返回 false，通过时返回 true */
export async function validateForm(form: FormInstanceFunctions | undefined): Promise<boolean> {
  const valid = await form?.validate()
  if (valid !== true) {
    notifyError('请检查表单填写')
    return false
  }
  return true
}

/** 分页初始化选项 */
interface UsePaginationOptions {
  pageSize?: number
  pageSizeOptions?: number[]
}

/** 创建列表页通用的分页状态 */
export function usePagination(total: Ref<number>, options: UsePaginationOptions = {}) {
  const current = ref(1)
  const pageSize = ref(options.pageSize ?? 20)

  const pagination = computed<PaginationProps>(() => ({
    current: current.value,
    pageSize: pageSize.value,
    total: total.value,
    pageSizeOptions: options.pageSizeOptions ?? [20, 50, 100],
    showPageSize: true,
  }))

  // 数据总量变小后，当前页不能超过最后一页；sync 使页码回退立即生效，供加载逻辑检测
  watch(
    total,
    (value) => {
      const maxPage = Math.max(1, Math.ceil(value / pageSize.value))
      if (current.value > maxPage) current.value = maxPage
    },
    { flush: 'sync' }
  )

  /** 同步 TDesign 表格内置分页的事件 */
  function applyPageInfo(info: PageInfo) {
    current.value = info.current
    pageSize.value = info.pageSize
  }

  return { current, pageSize, pagination, applyPageInfo }
}

/** 服务端分页列表：统一分页状态、当前页加载与翻页处理 */
export function usePagedRows<T>(
  fetcher: (query: PageQuery) => Promise<PageResult<T>>,
  options: UsePaginationOptions = {}
) {
  const rows = ref<T[]>([])
  const total = ref(0)
  const loading = ref(false)
  const { current, pageSize, pagination, applyPageInfo } = usePagination(total, options)

  async function load() {
    await runWithFlag(loading, async () => {
      const page = current.value
      const result = await fetcher({ limit: pageSize.value, offset: (page - 1) * pageSize.value })
      rows.value = result.items
      total.value = result.total
      // 删除当前页最后一条导致页码被回退时，按新页码重载一次
      if (current.value !== page) {
        const retry = await fetcher({
          limit: pageSize.value,
          offset: (current.value - 1) * pageSize.value,
        })
        rows.value = retry.items
        total.value = retry.total
      }
    })
  }

  /** 翻页：同步页码并从服务端加载新一页 */
  function onPageChange(info: PageInfo) {
    applyPageInfo(info)
    void load()
  }

  return { rows, total, loading, pagination, load, onPageChange }
}
