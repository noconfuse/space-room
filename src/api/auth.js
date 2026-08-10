import { request } from './http';

/**
 * 认证接口
 */
export const authApi = {
  register: (username, password) =>
    request('/auth/register', { method: 'POST', body: { username, password }, auth: false }),
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: { username, password }, auth: false }),
  me: () => request('/auth/me'),
  // 管理员：用户列表（支持用户名模糊搜索）
  adminUsers: (search = '') =>
    request(`/auth/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  // 管理员生成一次性重置链接
  adminResetLink: (username) =>
    request('/auth/admin/reset-link', { method: 'POST', body: { username } }),
  // 用户通过重置链接设置新密码（免登录）
  resetPassword: (token, password) =>
    request('/auth/reset-password', { method: 'POST', body: { token, password }, auth: false })
};
