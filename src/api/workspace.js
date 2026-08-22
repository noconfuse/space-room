import { request } from './http';

/**
 * 工作空间接口（云存储）
 */
export const workspaceApi = {
  list: () => request('/workspaces'),
  create: (name, desc) =>
    request('/workspaces', { method: 'POST', body: { name, desc } }),
  get: (id) => request(`/workspaces/${id}`),
  update: (id, payload) =>
    request(`/workspaces/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`/workspaces/${id}`, { method: 'DELETE' }),
  // 内置展示：免登录列表 / 免登录单项目（游客预览）/ 设为内置（仅管理员）
  featuredList: () => request('/workspaces/featured', { auth: false }),
  getPublic: (id) => request(`/workspaces/public/${id}`, { auth: false }),
  setFeatured: (id, featured) =>
    request(`/workspaces/${id}/feature`, { method: 'POST', body: { featured } }),
  publish: (id) => request(`/workspaces/${id}/publish`, { method: 'POST' }),
  publishStatus: (id) => request(`/workspaces/${id}/publish`),
  unpublish: (id) => request(`/workspaces/${id}/publish`, { method: 'DELETE' }),
  restoreFromPublished: (id) =>
    request(`/workspaces/${id}/publish/restore`, { method: 'POST' }),
  getPublished: (slug) => request(`/public/${slug}`, { auth: false }),
  // 管理员：查看所有用户的项目（含资源目录 / 发布链接 / 发布产物目录）
  adminProjects: () => request('/workspaces/admin')
};
