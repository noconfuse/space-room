<template>
  <div class="admin-page">
    <!-- 顶部 -->
    <header class="header">
      <div class="header-inner">
        <router-link to="/" class="brand">
          <span class="brand-mark">SpaceRoam</span>
          <span class="brand-divider"></span>
          <span class="brand-name">项目管理</span>
        </router-link>
        <nav class="nav">
          <router-link to="/">首页</router-link>
          <router-link to="/admin/users">用户管理</router-link>
          <router-link to="/about">关于</router-link>
          <a class="nav-link" @click="handleLogout">退出登录</a>
        </nav>
      </div>
    </header>

    <!-- 内容 -->
    <main class="content">
      <div class="content-head">
        <h2>项目管理</h2>
        <p>查看所有用户的项目、项目引用的资源目录、发布链接与发布产物目录。</p>
      </div>

      <div class="search-bar">
        <input
          v-model="keyword"
          class="search-input"
          type="text"
          placeholder="搜索项目名称…"
        />
        <select v-model="ownerFilter" class="search-input select" title="按作者筛选">
          <option value="">全部作者</option>
          <option v-for="o in owners" :key="o" :value="o">{{ o }}</option>
        </select>
        <select v-model="statusFilter" class="search-input select" title="按状态筛选">
          <option value="">全部状态</option>
          <option value="featured">内置展示</option>
          <option value="published">已发布</option>
          <option value="unpublished">未发布</option>
        </select>
        <span v-if="loading" class="search-hint">加载中…</span>
        <span v-else class="search-hint">共 {{ filtered.length }} 个项目</span>
      </div>

      <div v-if="!projects.length && !loading" class="empty">暂无项目</div>

      <div class="project-list">
        <div v-for="p in filtered" :key="p.id" class="project-card">
          <div class="card-head">
            <div class="card-title">
              <h3>{{ p.name }}</h3>
              <span v-if="p.isFeatured" class="badge builtin">内置</span>
              <span v-else class="badge">普通</span>
            </div>
            <div class="card-owner">作者：{{ p.ownerUsername }}</div>
          </div>

          <div class="card-meta">
            <span>{{ p.sceneCount }} 个场景</span>
            <span>·</span>
            <span>{{ p.eventCount }} 个事件</span>
            <span>·</span>
            <span class="updated">{{ shortTime(p.updatedAt) }}</span>
          </div>

          <div class="card-section">
            <div class="section-title">
              项目资源目录
              <span class="section-sub">{{ fmtSize(p.resourcesTotalSize) }}</span>
              <button class="toggle" @click="toggleSection(p, 'res')">
                {{ p._showRes ? '收起' : '查看' }}
              </button>
            </div>
            <div v-if="p._showRes" class="res-dirs">
              <div v-if="!p.resources.length" class="section-empty">该未引用任何上传资源</div>
              <div v-for="r in p.resources" :key="r.dir" class="res-item">
                <div class="res-item-top">
                  <a class="res-url" :href="r.url" target="_blank" rel="noopener">
                    {{ r.url }}
                  </a>
                  <span class="res-size">{{ fmtSize(r.size) }} · {{ r.fileCount }} 个文件</span>
                </div>
                <div class="res-files">
                  <div v-for="f in r.files" :key="f.name" class="res-file">
                    <span class="res-file-name">{{ f.name }}</span>
                    <span class="res-file-size">{{ fmtSize(f.size) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card-section">
            <div class="section-title">
              发布信息
              <span v-if="p.published" class="section-sub">v{{ p.published.version }}</span>
            </div>
            <div v-if="p.published" class="pub-info">
              <div class="pub-line">
                <span class="pub-label">发布链接</span>
                <a class="res-url" :href="p.published.url" target="_blank" rel="noopener">
                  {{ fullUrl(p.published.url) }}
                </a>
              </div>
              <div class="pub-line">
                <span class="pub-label">发布产物目录</span>
                <span class="pub-dir">/published/{{ p.published.dir }}/</span>
                <span class="res-size">{{ fmtSize(p.published.size) }}</span>
              </div>
              <div class="pub-line">
                <span class="pub-label">发布时间</span>
                <span class="pub-dir">{{ p.published.publishedAt }}</span>
              </div>
            </div>
            <div v-else class="empty">未发布</div>
          </div>

          <div class="card-foot">
            <a class="link" :href="`#/preview/${p.id}`" target="_blank" rel="noopener">预览 →</a>
            <a class="link" v-if="p.published" :href="p.published.url" target="_blank" rel="noopener">打开发布链接 →</a>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { workspaceApi } from '@/api/workspace';
import { useAuthStore } from '@/store/auth';

const router = useRouter();
const authStore = useAuthStore();

const projects = ref([]);
const keyword = ref('');
const ownerFilter = ref('');
const statusFilter = ref('');
const loading = ref(false);

// 所有项目作者，用于「按作者筛选」下拉
const owners = computed(() =>
  [...new Set(projects.value.map((p) => p.ownerUsername).filter(Boolean))].sort()
);

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return projects.value.filter((p) => {
    if (kw && !(p.name || '').toLowerCase().includes(kw)) return false;
    if (ownerFilter.value && p.ownerUsername !== ownerFilter.value) return false;
    if (statusFilter.value === 'featured' && !p.isFeatured) return false;
    if (statusFilter.value === 'published' && !p.published) return false;
    if (statusFilter.value === 'unpublished' && p.published) return false;
    return true;
  });
});

const shortTime = (t) => {
  if (!t) return '';
  return String(t).replace('T', ' ').slice(0, 16);
};

const fullUrl = (u) => `${window.location.origin}${u}`;

const fmtSize = (bytes = 0) => {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(n >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
};

const toggleSection = (p, key) => {
  const prop = `_show${key[0].toUpperCase()}${key.slice(1)}`;
  p[prop] = !p[prop];
};

const loadProjects = async () => {
  loading.value = true;
  try {
    const { projects: list } = await workspaceApi.adminProjects();
    projects.value = list.map((p) => ({ ...p, _showRes: false }));
  } catch (e) {
    projects.value = [];
  } finally {
    loading.value = false;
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
  await loadProjects();
});
</script>

<style lang="scss" scoped>
.admin-page {
  height: 100%;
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

.search-bar .select {
  max-width: 180px;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
  padding-right: 28px;
  background-image: url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%2388a0b8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
}

.search-bar .select option {
  color: #1a1a1a;
  background: #fff;
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.project-card {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: rgba(15, 22, 41, 0.5);
  padding: 20px 24px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;

  .card-title {
    display: flex;
    align-items: center;
    gap: 10px;

    h3 {
      font-size: 17px;
      font-weight: 500;
      color: #fff;
      margin: 0;
    }
  }

  .card-owner {
    font-size: 12px;
    color: rgba(230, 237, 247, 0.5);
    flex-shrink: 0;
  }
}

.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: rgba(230, 237, 247, 0.65);

  &.builtin {
    border-color: rgba(73, 72, 255, 0.4);
    color: #a5b4fc;
    background: rgba(73, 72, 255, 0.12);
  }
}

.card-meta {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: rgba(230, 237, 247, 0.4);
  margin: 12px 0 16px;

  .meta {
    color: rgba(230, 237, 247, 0.35);
  }
}

.card-section {
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  padding: 14px 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 500;
  color: #e6edf7;
  margin-bottom: 10px;

  .section-sub {
    font-size: 11px;
    font-weight: 400;
    color: rgba(230, 237, 247, 0.45);
  }

  .toggle {
    margin-left: auto;
    padding: 3px 12px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: transparent;
    color: #67e8f9;
    font-size: 12px;
    font-family: inherit;
    cursor: pointer;

    &:hover {
      border-color: rgba(34, 211, 238, 0.5);
    }
  }
}

.empty {
  font-size: 12px;
  color: rgba(230, 237, 247, 0.35);
}

.res-body,
.res-dir {
  font-size: 12px;
}

.res-item {
  margin-bottom: 12px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.02);
}

.res-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.res-url {
  font-size: 12px;
  color: #22d3ee;
  text-decoration: none;
  word-break: break-all;
  font-family: ui-monospace, monospace;

  &:hover {
    color: #67e8f9;
    text-decoration: underline;
  }
}

.res-size,
.res-meta {
  font-size: 11px;
  color: rgba(230, 237, 247, 0.45);
  white-space: nowrap;
}

.res-files {
  margin-top: 8px;
  border-top: 1px dashed rgba(255, 255, 255, 0.06);
  padding-top: 6px;
  max-height: 180px;
  overflow-y: auto;
}

.res-file {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 3px 2px;
  font-size: 11px;
  color: rgba(230, 237, 247, 0.5);

  .res-file-name {
    font-family: ui-monospace, monospace;
    word-break: break-all;
  }

  .res-file-size {
    color: rgba(230, 237, 247, 0.35);
    flex-shrink: 0;
  }
}

.pub-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pub-line {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-size: 12px;

  .pub-label {
    width: 90px;
    flex-shrink: 0;
    color: rgba(230, 237, 247, 0.45);
  }

  .pub-dir {
    color: rgba(230, 237, 247, 0.7);
    font-family: ui-monospace, monospace;
    word-break: break-all;
  }
}

.card-foot {
  display: flex;
  gap: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  padding-top: 14px;
}

.link {
  font-size: 13px;
  color: #22d3ee;
  text-decoration: none;
  font-weight: 500;

  &:hover { color: #67e8f9; }
}

.empty {
  font-size: 12px;
  color: rgba(230, 237, 247, 0.35);
  padding: 4px 0;
}

@media (max-width: 768px) {
  .header-inner,
  .content {
    padding-left: 20px;
    padding-right: 20px;
  }

  .card-head {
    flex-direction: column;
  }
}
</style>
