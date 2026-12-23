import { computed, ref, watch, type Ref } from 'vue'
import { MessagePlugin, type FormInstanceFunctions, type PageInfo, type PaginationProps } from 'tdesign-vue-next'
import { getErrorMessage } from '@/api'
import type { PageQuery, PageResult } from '@/types/common'

/** 成功提示 */
export function notifySuccess(message: string): void {
  MessagePlugin.success(message)
}

/** 错误提示 */
export function notifyError(error: unknown): void {
  const message = getErrorMessage(error)
  MessagePlugin.error(message)
}

/** 异步动作包装 */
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

/** 校验表单 */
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
  showPageSize?: boolean
}

/** 分页状态 */
export function usePagination(total: Ref<number>, options: UsePaginationOptions = {}) {
  const current = ref(1)
  const pageSize = ref(options.pageSize ?? 20)

  const pagination = computed<PaginationProps>(() => ({
    current: current.value,
    pageSize: pageSize.value,
    total: total.value,
    pageSizeOptions: options.pageSizeOptions ?? [20, 50, 100],
    showPageSize: options.showPageSize ?? true,
  }))

  // 页码回退立即生效
  watch(
    total,
    (value) => {
      const maxPage = Math.max(1, Math.ceil(value / pageSize.value))
      if (current.value > maxPage) current.value = maxPage
    },
    { flush: 'sync' }
  )

  /** 同步表格分页 */
  function applyPageInfo(info: PageInfo) {
    current.value = info.current
    pageSize.value = info.pageSize
  }

  return { current, pageSize, pagination, applyPageInfo }
}

/** 服务端分页列表 */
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
      // 删除末页最后一条后重载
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

  /** 翻页 */
  function onPageChange(info: PageInfo) {
    applyPageInfo(info)
    void load()
  }

  /** 回到第一页重新加载 */
  function reload() {
    current.value = 1
    void load()
  }

  return { rows, total, loading, pagination, load, reload, onPageChange }
}
