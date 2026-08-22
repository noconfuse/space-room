<template>
  <div class="admin-page">
    <!-- 顶部 -->
    <header class="header">
      <div class="header-inner">
        <router-link to="/" class="brand">
          <span class="brand-mark">SpaceRoam</span>
          <span class="brand-divider"></span>
          <span class="brand-name">用户管理</span>
        </router-link>
        <nav class="nav">
          <router-link to="/">首页</router-link>
          <router-link to="/admin/projects">项目管理</router-link>
          <router-link to="/about">关于</router-link>
          <a class="nav-link" @click="handleLogout">退出登录</a>
        </nav>
      </div>
    </header>

    <!-- 内容 -->
    <main class="content">
      <div class="content-head">
        <h2>用户管理</h2>
        <p>通过用户名模糊搜索用户，可为其生成一次性密码重置链接，用户打开链接即可自行设置新密码。</p>
      </div>

      <div class="search-bar">
        <input
          v-model="keyword"
          class="search-input"
          type="text"
          placeholder="搜索用户名…"
        />
        <span v-if="loading" class="search-hint">加载中…</span>
        <span v-else class="search-hint">共 {{ users.length }} 个用户</span>
      </div>

      <div class="table-wrap">
        <table class="user-table">
          <thead>
            <tr>
              <th>用户名</th>
              <th>角色</th>
              <th>注册时间</th>
              <th class="th-actions">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!users.length">
              <td colspan="4" class="empty">未找到匹配的用户</td>
            </tr>
            <tr v-for="u in users" :key="u.id">
              <td>
                <span class="user-name">{{ u.username }}</span>
              </td>
              <td>
                <span v-if="u.isAdmin" class="badge admin">管理员</span>
                <span v-else class="badge">普通用户</span>
              </td>
              <td class="cell-muted">{{ u.createdAt }}</td>
              <td class="td-actions">
                <button
                  class="btn primary"
                  :disabled="genLoading === u.username"
                  @click="generateLink(u)"
                >
                  {{ genLoading === u.username ? '生成中…' : '生成重置链接' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- 重置链接结果弹层 -->
    <Teleport to="body">
      <transition name="modal-fade">
        <div v-if="linkVisible" class="modal-overlay" @click.self="linkVisible = false">
          <div class="modal">
            <div class="modal-title">重置链接已生成</div>
            <div class="modal-tip">
              已为「{{ linkUser }}」生成一次性重置链接，请复制并通过微信发送给用户。
            </div>
            <div class="link-field">
              <input class="input" readonly :value="link" @focus="$event.target.select()" />
              <button class="btn" :disabled="copied" @click="copyLink">
                {{ copied ? '已复制' : '复制' }}
              </button>
            </div>
            <p class="link-tip">链接 24 小时内有效、仅可使用一次；用户打开链接即可直接设置新密码。</p>
            <div class="modal-actions">
              <button class="btn primary" @click="linkVisible = false">完成</button>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/store/auth';

const router = useRouter();
const authStore = useAuthStore();

const users = ref([]);
const keyword = ref('');
const loading = ref(false);
const genLoading = ref('');
const link = ref('');
const linkUser = ref('');
const linkVisible = ref(false);
const copied = ref(false);

// 搜索防抖：停止输入 300ms 后请求
let searchTimer = null;
watch(keyword, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadUsers, 300);
});

const loadUsers = async () => {
  loading.value = true;
  try {
    const { users: list } = await authApi.adminUsers(keyword.value.trim());
    users.value = list;
  } catch (e) {
    users.value = [];
  } finally {
    loading.value = false;
  }
};

const generateLink = async (u) => {
  genLoading.value = u.username;
  try {
    const { link: url } = await authApi.adminResetLink(u.username);
    link.value = url;
    linkUser.value = u.username;
    copied.value = false;
    linkVisible.value = true;
  } catch (e) {
    // 复用浏览器原生提示，避免再引入弹窗组件
    window.alert(e.message || '生成失败，请重试');
  } finally {
    genLoading.value = '';
  }
};

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(link.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch {
    window.alert('复制失败，请手动选择链接复制');
  }
};

const handleLogout = () => {
  authStore.logout();
  router.replace('/');
};

onMounted(async () => {
  if (!authStore.ready) await authStore.restore();
  if (!authStore.isAdmin) {
    router.replace('/');
    return;
  }
  await loadUsers();
});
</script>

<style lang="scss" scoped>
.admin-page {
  min-height: 100%;
  overflow-y: auto;
  background:
    radial-gradient(ellipse at 20% 0%, rgba(34, 211, 238, 0.08) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 30%, rgba(73, 72, 255, 0.06) 0%, transparent 50%),
    #050816;
  color: #e6edf7;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

// ===== Header =====
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(5, 8, 22, 0.7);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.header-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 18px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: #fff;
  text-decoration: none;
}

.brand-mark {
  font-weight: 600;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-divider {
  width: 1px;
  height: 12px;
  background: rgba(255, 255, 255, 0.2);
}

.brand-name {
  color: rgba(230, 237, 247, 0.6);
}

.nav {
  display: flex;
  gap: 24px;
  font-size: 13px;

  a {
    color: rgba(230, 237, 247, 0.6);
    text-decoration: none;
    cursor: pointer;
    transition: color 0.15s;
    &:hover { color: #22d3ee; }
  }
}

// ===== 内容 =====
.content {
  max-width: 1120px;
  margin: 0 auto;
  padding: 48px 32px;
}

.content-head {
  margin-bottom: 28px;

  h2 {
    font-size: 26px;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: #fff;
    margin: 0 0 10px;
  }

  p {
    font-size: 13px;
    line-height: 1.7;
    color: rgba(230, 237, 247, 0.55);
    margin: 0;
  }
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;

  .search-input {
    flex: 1;
    max-width: 340px;
    padding: 10px 14px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.04);
    color: #e6edf7;
    font-size: 14px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.15s;

    &::placeholder {
      color: rgba(230, 237, 247, 0.3);
    }

    &:focus {
      border-color: rgba(34, 211, 238, 0.6);
    }
  }

  .search-hint {
    font-size: 12px;
    color: rgba(230, 237, 247, 0.4);
  }
}

.table-wrap {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  overflow: hidden;
  background: rgba(15, 22, 41, 0.5);
}

.user-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th {
    text-align: left;
    padding: 14px 20px;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.05em;
    color: rgba(230, 237, 247, 0.45);
    background: rgba(255, 255, 255, 0.02);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  td {
    padding: 14px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    color: rgba(230, 237, 247, 0.85);
  }

  tr:last-child td {
    border-bottom: none;
  }

  tr:hover td {
    background: rgba(34, 211, 238, 0.04);
  }

  .th-actions,
  .td-actions {
    text-align: right;
  }

  .empty {
    text-align: center;
    padding: 40px 0;
    color: rgba(230, 237, 247, 0.35);
  }

  .cell-muted {
    color: rgba(230, 237, 247, 0.45);
    font-size: 12px;
  }
}

.user-name {
  color: #f4f7fb;
  font-weight: 500;
}

.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: rgba(230, 237, 247, 0.65);

  &.admin {
    border-color: rgba(34, 211, 238, 0.4);
    color: #22d3ee;
    background: rgba(34, 211, 238, 0.08);
  }
}

.btn {
  padding: 7px 16px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: transparent;
  color: #e6edf7;
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(34, 211, 238, 0.5);
    color: #22d3ee;
  }

  &.primary {
    background: rgba(34, 211, 238, 0.12);
    border-color: rgba(34, 211, 238, 0.35);
    color: #67e8f9;

    &:hover {
      background: rgba(34, 211, 238, 0.2);
      box-shadow: 0 6px 20px rgba(34, 211, 238, 0.15);
    }
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

// ===== 链接弹层 =====
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(3, 6, 16, 0.6);
  backdrop-filter: blur(4px);
}

.modal {
  width: 460px;
  max-width: calc(100vw - 48px);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #101830;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
  color: #e6edf7;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #f4f7fb;
  margin-bottom: 6px;
}

.modal-tip {
  font-size: 12px;
  color: rgba(230, 237, 247, 0.55);
  margin-bottom: 16px;
}

.link-field {
  display: flex;
  gap: 8px;

  .input {
    flex: 1;
    padding: 9px 12px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.04);
    color: #e6edf7;
    font-size: 12px;
    font-family: inherit;
    outline: none;
  }

  .btn {
    white-space: nowrap;
  }
}

.link-tip {
  margin: 10px 0 0;
  font-size: 11px;
  line-height: 1.6;
  color: rgba(230, 237, 247, 0.4);
}

.modal-actions {
  margin-top: 18px;
  display: flex;
  justify-content: flex-end;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.18s;
}

.modal-fade-enter-active .modal,
.modal-fade-leave-active .modal {
  transition: transform 0.18s;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;

  .modal {
    transform: translateY(8px) scale(0.98);
  }
}

@media (max-width: 768px) {
  .header-inner,
  .content {
    padding-left: 20px;
    padding-right: 20px;
  }

  .user-table th:nth-child(3),
  .user-table td:nth-child(3) {
    display: none;
  }
}
</style>
