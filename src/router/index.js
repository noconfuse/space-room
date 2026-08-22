import { createRouter, createWebHashHistory } from 'vue-router';
import { getToken } from '@/api/http';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '作品首页' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/reset',
    name: 'Reset',
    component: () => import('@/views/Reset.vue'),
    meta: { title: '重置密码' }
  },
  {
    path: '/editor/:id',
    name: 'Editor',
    component: () => import('@/views/Editor.vue'),
    meta: { title: '3D 编辑器' }
  },
  {
    path: '/preview/:id',
    name: 'Preview',
    component: () => import('@/views/Preview.vue'),
    meta: { title: '3D 预览' }
  },
  {
    path: '/p/:slug',
    name: 'PublishPreview',
    component: () => import('@/views/Preview.vue'),
    meta: { title: '3D 作品' }
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('@/views/About.vue'),
    meta: { title: '项目介绍' }
  },
  {
    path: '/admin/users',
    name: 'UserManage',
    component: () => import('@/views/UserManage.vue'),
    meta: { title: '用户管理' }
  },
  {
    path: '/admin/projects',
    name: 'AdminProjects',
    component: () => import('@/views/AdminProjects.vue'),
    meta: { title: '项目管理' }
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

// 编辑器必须登录（内置项目也仅管理员可编辑，由后端权限兜底）；
// 预览页对游客放行：游客通过公开接口访问「内置展示」项目，非内置项目会被接口拒绝。
router.beforeEach((to) => {
  if (to.name === 'Editor' && !getToken()) {
    return { name: 'Login', query: { redirect: to.fullPath } };
  }
  return true;
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · SpaceRoam` : 'SpaceRoam';
});

export default router;
