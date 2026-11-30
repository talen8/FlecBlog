/** 上传类型（决定后端归类与允许的文件格式） */
export type UploadType = 'user_avatar' | 'comment_image' | 'feedback';

/** 上传响应 */
export interface UploadResponse {
  original_name: string;
  file_url: string;
}
