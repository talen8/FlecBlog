/** 文件索引记录 */
export interface FileItem {
  id: string
  file_name: string
  mime_type: string
  size: number
  created_at: string
  client_key: string
  site_url: string
  url: string
}

/** 文件列表筛选 */
export interface FileFilter {
  keyword?: string
  mime_type?: string
  site?: string
}