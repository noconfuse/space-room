<template>
  <div class="home">
    <header class="header">
      <div class="header-inner">
        <div class="brand">
          <span class="brand-mark">SpaceRoam</span>
          <span class="brand-divider"></span>
          <span class="brand-name">空间漫游</span>
        </div>
        <nav class="nav">
          <!-- hash 路由下不能使用 #projects 锚点（会被当作路由路径导致黑屏），改为点击滚动 -->
          <a href="#projects" @click.prevent="scrollToProjects">项目</a>
          <router-link to="/about">关于</router-link>
          <template v-if="authStore.isLoggedIn">
            <div
              class="user-menu"
              @mouseenter="userMenuOpen = true"
              @mouseleave="userMenuOpen = false"
            >
              <span class="user-name">{{ authStore.user?.username }} ▾</span>
              <transition name="dropdown">
                <div v-show="userMenuOpen" class="user-dropdown">
                  <div class="dropdown-header">我的项目 ({{ workspaces.length }})</div>
                  <div class="dropdown-projects">
                    <router-link
                      v-for="ws in workspaces"
                      :key="ws.id"
                      :to="{ name: 'Editor', params: { id: ws.id } }"
                      class="dropdown-item"
                    >
                      <span class="dropdown-item-dot"></span>
                      <span class="dropdown-item-text">{{ ws.name }}</span>
                    </router-link>
                    <div v-if="!workspaces.length" class="dropdown-empty">
                      还没有项目
                    </div>
                  </div>
                  <div class="dropdown-divider"></div>
                  <router-link v-if="authStore.isAdmin" to="/admin/users" class="dropdown-action primary">用户管理</router-link>
                  <a class="dropdown-action" @click="handleLogout">退出登录</a>
                </div>
              </transition>
            </div>
          </template>
          <router-link v-else to="/login" class="nav-link">登录</router-link>
        </nav>
      </div>
    </header>

    <section class="banner">
      <div class="banner-art" aria-hidden="true">
        <ShaderPlayer src="/static/glsl/city.glsl" preserve-drawing-buffer />
      </div>

      <div class="banner-inner">
        <h1>三维空间 · 第一人称沉浸式漫游</h1>
        <p>将城市、工厂等三维模型配置生成可交付的漫游空间，体验身临其境的沉浸漫游。</p>
        <div class="banner-stats">
          <div class="stat"><span class="stat-num">{{ featured.length }}</span><span class="stat-label">内置作品</span></div>
          <div class="stat"><span class="stat-num">{{ totalScenes }}</span><span class="stat-label">场景总数</span></div>
          <div class="stat"><span class="stat-num">{{ totalEvents }}</span><span class="stat-label">可触发事件</span></div>
        </div>
      </div>
    </section>

    <!-- 项目列表：内置示例 + 我的项目（合并） -->
    <section id="projects" class="works">
      <div class="works-head">
        <h2>项目</h2>
      </div>

      <div class="works-grid">
        <!-- 内置展示项目：管理员配置，所有人可见；仅管理员可编辑 -->
        <article
          v-for="f in featured"
          :key="f.id"
          class="work-card"
        >
          <div class="work-cover ws-cover" :style="workspaceCoverStyle(f)">
            <div class="cover-mesh" aria-hidden="true"></div>
            <span class="cover-tag builtin">内置</span>
            <span class="cover-glow"></span>
          </div>
          <div class="work-body">
            <h3>{{ f.name }}</h3>
            <p>{{ f.desc || '管理员配置的内置项目。' }}</p>
            <div class="work-meta">
              <span>{{ f.sceneCount }} 个场景</span>
              <span>·</span>
              <span>{{ f.eventCount }} 个事件</span>
            </div>
            <div class="work-actions">
              <router-link
                v-if="authStore.isAdmin"
                :to="{ name: 'Editor', params: { id: f.id } }"
                class="link"
              >
                编辑 →
              </router-link>
              <router-link :to="{ name: 'Preview', params: { id: f.id } }" class="link">
                预览 →
              </router-link>
            </div>
          </div>
        </article>

        <!-- 我的项目（排除已设为内置的，避免与顶部重复） -->
        <article
          v-for="ws in myWorkspaces"
          :key="ws.id"
          class="work-card mine"
        >
          <div class="work-cover ws-cover" :style="workspaceCoverStyle(ws)">
            <div class="cover-mesh" aria-hidden="true"></div>
            <span
              class="cover-tag"
              :class="{ builtin: ws.isFeatured }"
            >{{ ws.isFeatured ? '内置' : '我的项目' }}</span>
            <span class="cover-glow"></span>
          </div>
          <div class="work-body">
            <h3>{{ ws.name }}</h3>
            <p>{{ ws.desc || '尚未配置场景，进入编辑器开始创作。' }}</p>
            <div class="work-meta">
              <span>{{ ws.sceneCount }} 个场景</span>
              <span>·</span>
              <span>{{ ws.eventCount }} 个事件</span>
              <span>·</span>
              <span>{{ ws.updatedAt || '刚刚创建' }}</span>
            </div>
            <div class="work-actions">
              <router-link :to="{ name: 'Editor', params: { id: ws.id } }" class="link">
                编辑 →
              </router-link>
              <router-link :to="{ name: 'Preview', params: { id: ws.id } }" class="link">
                预览 →
              </router-link>
              <a
                v-if="authStore.isAdmin"
                class="link"
                @click="toggleFeatured(ws)"
              >{{ ws.isFeatured ? '取消内置' : '设为内置' }}</a>
              <a class="link danger" @click="removeWorkspace(ws)">删除</a>
            </div>
          </div>
        </article>

        <!-- 新建项目卡片（仅登录后可见） -->
        <article
          v-if="authStore.isLoggedIn"
          class="work-card create-card"
          @click="createWorkspace"
        >
          <div class="create-inner">
            <div class="create-icon">+</div>
            <div class="create-title">新建项目</div>
            <div class="create-desc">创建空白项目，进入编辑器配置场景</div>
          </div>
        </article>
      </div>
    </section>

    <section id="about" class="about">
      <div class="about-inner">
        <div class="about-col">
          <span class="label">简介</span>
          <p>面向城市、工厂等三维模型的第一人称沉浸式漫游空间：配置生成、事件绑定、发布部署。</p>
        </div>
        <div class="about-col">
          <span class="label">技术栈</span>
          <p>Vue 3 · Three.js · Pinia · Vite</p>
        </div>
        <div class="about-col">
          <span class="label">模型</span>
          <p>在编辑器中上传 GLB / GLTF 模型即可配置生成漫游空间；内置项目由管理员发布展示。</p>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="footer-inner">
        <span>© SpaceRoam</span>
        <div class="footer-right">
          <span class="footer-link" @click="qrVisible = !qrVisible">联系管理员</span>
          <transition name="fade">
            <div v-if="qrVisible" class="footer-qr">
              <img :src="'/static/wechat-qr.png'" alt="管理员微信二维码" />
              <p>扫码添加微信<br />密码重置 · 合作咨询</p>
            </div>
          </transition>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { ShaderPlayer } from 'vue-shadertoy-player';
import { useAuthStore } from '@/store/auth';
import { workspaceApi } from '@/api/workspace';
import { dialog } from '@/utils/dialog';

const authStore = useAuthStore();
const workspaces = ref([]);
const featured = ref([]);
const userMenuOpen = ref(false);
const qrVisible = ref(false);

// 内置项目统计（来自公开接口，未登录也能看到）
const totalScenes = computed(() =>
  featured.value.reduce((sum, f) => sum + (f.sceneCount || 0), 0)
);
const totalEvents = computed(() =>
  featured.value.reduce((sum, f) => sum + (f.eventCount || 0), 0)
);

// 导航「项目」：滚动到项目列表区域（hash 路由下禁用 # 锚点）
const scrollToProjects = () => {
  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
};

// 项目封面：根据 id 哈希取色
const workspaceCoverStyle = (ws) => {
  let h = 0;
  for (const ch of ws.id) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return {
    background: `linear-gradient(135deg, hsl(${h} 70% 55%) 0%, hsl(${(h + 40) % 360} 70% 40%) 55%, #0b1224 100%)`
  };
};

// ============ 首屏 banner：WebGL Shader 背景（由 vue-shadertoy-player 组件提供） ============

onMounted(async () => {
  // 内置项目公开可见，未登录也先拉取
  await loadFeatured();
  await authStore.restore();
  if (authStore.isLoggedIn) await loadWorkspaces();
});

// 内置展示项目列表（免登录）
const loadFeatured = async () => {
  try {
    const { featured: list } = await workspaceApi.featuredList();
    featured.value = list;
  } catch {
    // 公开接口异常时静默，内置区留空
  }
};

// 登录状态变化时同步项目列表
authStore.$subscribe(() => {
  if (authStore.user) loadWorkspaces();
  else workspaces.value = [];
});

const loadWorkspaces = async () => {
  try {
    const { workspaces: list } = await workspaceApi.list();
    workspaces.value = list;
  } catch (e) {
    // 未登录时静默失败
  }
};

// 我的项目：排除已设为内置的，避免与顶部「内置项目」重复展示
const myWorkspaces = computed(() =>
  workspaces.value.filter((w) => !w.isFeatured)
);

const createWorkspace = async () => {
  const name = await dialog.prompt('请输入项目名称，创建后将自动进入编辑器。', {
    title: '新建项目',
    placeholder: '项目名称'
  });
  if (!name) return;
  try {
    const { workspace } = await workspaceApi.create(name);
    workspaces.value = [workspace, ...workspaces.value];
    window.location.hash = `#/editor/${workspace.id}`;
  } catch (e) {
    dialog.alert(e.message || '创建失败', { title: '创建失败' });
  }
};

const removeWorkspace = async (ws) => {
  const ok = await dialog.confirm(
    `确定删除项目「${ws.name}」？此操作不可恢复。`,
    { title: '删除项目', danger: true, okText: '删除' }
  );
  if (!ok) return;
  try {
    await workspaceApi.remove(ws.id);
    workspaces.value = workspaces.value.filter((w) => w.id !== ws.id);
    await loadFeatured(); // 删除的内置项目同步从首页消失
  } catch (e) {
    dialog.alert(e.message || '删除失败', { title: '删除失败' });
  }
};

// 设为 / 取消「内置展示」（仅管理员）：项目进入首页，所有访客可预览
const toggleFeatured = async (ws) => {
  const next = !ws.isFeatured;
  const ok = await dialog.confirm(
    next
      ? `将「${ws.name}」设为内置展示？之后所有访客都能在首页看到并预览。`
      : `将「${ws.name}」取消内置展示？项目会从首页移除，内容保留。`,
    { title: next ? '设为内置' : '取消内置', okText: '确认' }
  );
  if (!ok) return;
  try {
    await workspaceApi.setFeatured(ws.id, next);
    ws.isFeatured = next;
    await loadFeatured();
  } catch (e) {
    dialog.alert(e.message || '操作失败', { title: '操作失败' });
  }
};

const handleLogout = () => {
  authStore.logout();
  workspaces.value = [];
  userMenuOpen.value = false;
};
</script>

<style lang="scss" scoped>
.home {
  height: 100%;
  overflow-y: auto;
  background:
    radial-gradient(ellipse at 20% 0%, rgba(34, 211, 238, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 30%, rgba(73, 72, 255, 0.1) 0%, transparent 50%),
    #050816;
  color: #e6edf7;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-feature-settings: 'cv11', 'ss01';
}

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
}

.brand-mark {
  font-weight: 600;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  -webkit-background-clip: text;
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
  align-items: center;

  a {
    color: rgba(230, 237, 247, 0.6);
    text-decoration: none;
    transition: color 0.15s;
    &:hover { color: #22d3ee; }
  }

  .user-name {
    color: #67e8f9;
    font-weight: 500;
    cursor: default;
    user-select: none;
  }
}

// ===== 账户下拉菜单 =====
.user-menu {
  position: relative;
}

.user-dropdown {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 240px;
  background: rgba(13, 19, 36, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 6px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(14px);
}

.dropdown-header {
  font-size: 11px;
  letter-spacing: 0.06em;
  color: rgba(230, 237, 247, 0.45);
  padding: 8px 10px 6px;
  text-transform: uppercase;
}

.dropdown-projects {
  max-height: 220px;
  overflow-y: auto;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  font-size: 13px;
  color: rgba(230, 237, 247, 0.85);
  text-decoration: none;
  border-radius: 6px;
  transition: background 0.15s;

  &:hover {
    background: rgba(34, 211, 238, 0.08);
    color: #67e8f9;
  }
}

.dropdown-item-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22d3ee;
  flex: none;
}

.dropdown-item-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-empty {
  padding: 10px;
  font-size: 12px;
  color: rgba(230, 237, 247, 0.4);
  text-align: center;
}

.dropdown-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  margin: 4px 6px;
}

.dropdown-action {
  display: block;
  padding: 8px 10px;
  font-size: 13px;
  color: #f87171;
  text-decoration: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: rgba(248, 113, 113, 0.1);
  }

  &.primary {
    color: rgba(230, 237, 247, 0.8);

    &:hover {
      background: rgba(34, 211, 238, 0.1);
      color: #22d3ee;
    }
  }
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s, transform 0.15s;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

// ===== 旧版（已移除）样式 =====
.workspace-empty {
  padding: 48px 0;
  text-align: center;
  font-size: 13px;
  color: rgba(230, 237, 247, 0.45);
  border: 1px dashed rgba(255, 255, 255, 0.12);
  border-radius: 10px;
}

.link-btn.primary {
  color: #050816;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  border: none;
  font-weight: 600;

  &:hover {
    color: #050816;
    box-shadow: 0 6px 18px rgba(34, 211, 238, 0.3);
  }
}

.link.danger {
  color: #f87171;

  &:hover { color: #fca5a5; }
}

.ws-cover {
  background-color: #0b1224;
}


// 内置示例标识
.cover-tag.builtin {
  background: rgba(73, 72, 255, 0.18);
  border-color: rgba(165, 180, 252, 0.35);
  color: #a5b4fc;
}

// 新建项目卡片
.create-card {
  cursor: pointer;
  border-style: dashed;
  border-color: rgba(255, 255, 255, 0.14);
  background: transparent;

  &:hover {
    border-color: rgba(34, 211, 238, 0.5);
    background: rgba(34, 211, 238, 0.04);
  }
}

.create-inner {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px 24px;
  color: rgba(230, 237, 247, 0.55);
  min-height: 280px;
}

.create-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 1px dashed rgba(34, 211, 238, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 300;
  color: #22d3ee;
  margin-bottom: 14px;
}

.create-title {
  font-size: 15px;
  font-weight: 500;
  color: #e6edf7;
  margin-bottom: 6px;
}

.create-desc {
  font-size: 12px;
  color: rgba(230, 237, 247, 0.4);
  line-height: 1.5;
}

.banner {
  position: relative;
  height: 560px;
  min-height: 560px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow: hidden;
  background: #070c1c;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

// ===== WebGL Shader 背景层（vue-shadertoy-player 组件铺满） =====
.banner-art {
  position: absolute;
  inset: 0;
}

.banner-inner {
  position: relative;
  z-index: 2;
  max-width: 1120px;
  padding: 96px 32px 0;
  text-align: center;
  pointer-events: none; // 让鼠标穿透到 canvas，Shader 可响应交互
}

.banner-inner h1 {
  font-size: 54px;
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.1;
  margin-bottom: 18px;
  color: #f4f7fb;
  animation: titleGlow 5s ease-in-out infinite;
}

// 标题呼吸辉光（柔和，不依赖渐变）
@keyframes titleGlow {
  0%, 100% { text-shadow: 0 0 26px rgba(34, 211, 238, 0.14); }
  50% { text-shadow: 0 0 54px rgba(34, 211, 238, 0.42); }
}

.banner-inner p {
  font-size: 17px;
  color: rgba(230, 237, 247, 0.62);
  max-width: 580px;
  line-height: 1.55;
  margin: 0 auto;
}

.banner-stats {
  display: flex;
  justify-content: center;
  gap: 48px;
  margin-top: 48px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-num {
  font-size: 32px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #22d3ee;
}

.stat-label {
  font-size: 12px;
  letter-spacing: 0.06em;
  color: rgba(230, 237, 247, 0.5);
  text-transform: uppercase;
}

.works {
  padding: 80px 32px;
  max-width: 1120px;
  margin: 0 auto;
}

.works-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;

  h2 {
    font-size: 26px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: #fff;
  }
}

.link-btn {
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: rgba(230, 237, 247, 0.6);
  font-size: 12px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.15s;

  &:hover {
    color: #22d3ee;
    border-color: rgba(34, 211, 238, 0.5);
  }
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.work-card {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: rgba(15, 22, 41, 0.6);
  overflow: hidden;
  transition: all 0.25s;
  backdrop-filter: blur(8px);

  &:hover {
    border-color: rgba(34, 211, 238, 0.4);
    transform: translateY(-4px);
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.4),
                0 0 24px rgba(34, 211, 238, 0.15);
  }
}

.work-cover {
  height: 200px;
  position: relative;
  overflow: hidden;
  background-color: #0b1224;
}

// 在封面渐变上叠一层暗角，让色块更聚焦中心
.cover-mesh {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 30% 70%, transparent 0%, rgba(0, 0, 0, 0.55) 80%),
    repeating-linear-gradient(
      45deg,
      transparent 0,
      transparent 14px,
      rgba(255, 255, 255, 0.04) 14px,
      rgba(255, 255, 255, 0.04) 15px
    );
}

// 右上角辉光，鼠标 hover 卡片时显现
.cover-glow {
  position: absolute;
  top: -40px;
  right: -40px;
  width: 160px;
  height: 160px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, transparent 70%);
  opacity: 0;
  transition: opacity 0.3s;
}

.work-card:hover .cover-glow {
  opacity: 1;
}

.cover-tag {
  position: absolute;
  top: 14px;
  left: 14px;
  font-size: 10px;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(6px);
}

.work-body {
  padding: 22px;

  h3 {
    font-size: 17px;
    font-weight: 500;
    margin-bottom: 8px;
    color: #fff;
  }

  p {
    font-size: 13px;
    color: rgba(230, 237, 247, 0.55);
    margin-bottom: 18px;
    line-height: 1.55;
  }
}

.work-meta {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: rgba(230, 237, 247, 0.4);
  margin-bottom: 18px;
  padding-bottom: 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.work-actions {
  display: flex;
  gap: 18px;
}

.link {
  font-size: 13px;
  color: #22d3ee;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.15s;

  &:hover { color: #67e8f9; }
}

.about {
  padding: 80px 32px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(5, 8, 22, 0.5);
}

.about-inner {
  max-width: 1120px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 48px;
}

.about-col {
  .label {
    font-size: 11px;
    letter-spacing: 0.1em;
    color: #22d3ee;
    display: block;
    margin-bottom: 12px;
    text-transform: uppercase;
  }

  p {
    font-size: 14px;
    line-height: 1.65;
    color: rgba(230, 237, 247, 0.7);

    code {
      font-family: 'SF Mono', Menlo, monospace;
      font-size: 12px;
      background: rgba(34, 211, 238, 0.1);
      border: 1px solid rgba(34, 211, 238, 0.2);
      padding: 1px 6px;
      border-radius: 4px;
      color: #67e8f9;
    }
  }
}

.footer {
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(5, 8, 22, 0.6);
}

.footer-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 32px;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(230, 237, 247, 0.4);
}

.footer-right {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
}

.footer-link {
  cursor: pointer;
  color: rgba(230, 237, 247, 0.55);
  transition: color 0.15s;

  &:hover {
    color: #22d3ee;
  }
}

.footer-qr {
  position: absolute;
  right: 0;
  bottom: 36px;
  padding: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  background: rgba(15, 22, 41, 0.96);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4);
  text-align: center;

  img {
    width: 128px;
    height: 128px;
    border-radius: 6px;
    display: block;
  }

  p {
    margin-top: 8px;
    font-size: 11px;
    line-height: 1.6;
    color: rgba(230, 237, 247, 0.55);
    white-space: nowrap;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .banner { height: 520px; min-height: 520px; }
  .banner-inner h1 { font-size: 34px; }
  .banner-inner { padding: 60px 32px 0; }
  .banner-stats { gap: 24px; }
  .about-inner { grid-template-columns: 1fr; gap: 32px; }
  .works-grid { grid-template-columns: 1fr; }
}
</style>
