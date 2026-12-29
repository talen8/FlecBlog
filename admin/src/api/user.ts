import request from '@/utils/request';
import type {
  LoginParams,
  LoginResponse,
  User,
  UserListData,
  UserListQuery,
  CreateUserRequest,
  UpdateUserRequest,
  UpdateProfileRequest,
  ChangePasswordRequest,
} from '@/types/user';

/**
 * 用户登录
 * @param data 登录参数
 * @returns Promise<LoginResponse>
 */
export function login(data: LoginParams): Promise<LoginResponse> {
  return request.post('/auth/login', data);
}

/**
 * 获取当前登录用户信息
 * @returns Promise<User>
 */
export function getProfile(): Promise<User> {
  return request.get('/user/profile');
}

/**
 * 更新当前用户资料
 * @param data 资料数据
 * @returns Promise<User>
 */
export function updateProfile(data: UpdateProfileRequest): Promise<User> {
  return request.patch('/user/profile', data);
}

/**
 * 修改当前用户密码
 * @param data 密码信息
 * @returns Promise<void>
 */
export function changePassword(data: ChangePasswordRequest): Promise<void> {
  return request.put('/user/password', data);
}

/**
 * 用户登出
 * @returns Promise<void>
 */
export function logout(): Promise<void> {
  return request.post('/auth/logout');
}

/**
 * 获取用户列表
 * @param params 查询参数
 * @returns Promise<UserListData>
 */
export function getUsers(params: UserListQuery): Promise<UserListData> {
  return request.get('/admin/users', { params });
}

/**
 * 删除用户
 * @param id 用户ID
 * @returns Promise<void>
 */
export function deleteUser(id: number): Promise<void> {
  return request.delete(`/admin/users/${id}`);
}

/**
 * 创建用户
 * @param data 用户数据
 * @returns Promise<User>
 */
export function createUser(data: CreateUserRequest): Promise<User> {
  return request.post('/admin/users', data);
}

/**
 * 更新用户
 * @param id 用户ID
 * @param data 更新数据
 * @returns Promise<User>
 */
export function updateUser(id: number, data: UpdateUserRequest): Promise<User> {
  return request.put(`/admin/users/${id}`, data);
}
