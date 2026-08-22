<template>
  <div class="preview">
    <SceneViewer
      ref="viewerRef"
      mode="preview"
      @load-progress="handleLoadProgress"
      @ready="handleEngineReady"
    />

    <!-- 顶部信息 -->
    <div class="topbar">
      <button class="back" @click="goBack">←</button>
      <div class="info">
        <span class="city">{{ sceneStore.currentCity?.name }}</span>
        <span class="sep">/</span>
        <span class="scene">{{ currentScene.name }}</span>
      </div>
      <div class="topbar-right">
        <router-link
          v-if="canEdit"
          :to="{ name: 'Editor', params: { id: route.params.id } }"
          class="editor-link"
        >
          编辑
        </router-link>
        <button v-if="!showGuide" class="help-btn" @click="showGuide = true" title="操作指南">?</button>
        <button class="fs-btn" @click="onResetView" title="重置视角到初始位置">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="5"/>
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
          </svg>
        </button>
        <button class="fs-btn" @click="toggleFullscreen" :title="fullscreen ? '退出全屏' : '全屏'" :class="{ on: fullscreen }">
          <svg viewBox="0 0 24 24" width="15" height="15">
            <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- 弹窗（与问答面板共享遮罩与居中样式） -->
    <transition name="fade">
      <div v-if="modal.text || modal.title" class="modal-mask" @click.self="closeModal">
        <div class="modal-card">
          <div v-if="modal.title" class="modal-card-title">{{ modal.title }}</div>
          <div class="modal-card-content" v-html="modal.text"></div>
          <div class="modal-card-actions">
            <button class="btn-text" @click="closeModal">关闭</button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 问答面板：居中展示，问题-答案成对 -->
    <transition name="fade">
      <div
        v-if="questionInfo.show"
        class="modal-mask"
        @click.self="closeModal"
      >
        <div class="modal-card q-panel" @click.stop>
          <div class="modal-card-header">
            <span class="modal-card-title">问答</span>
            <button class="btn-text" @click="closeModal">关闭</button>
          </div>
          <div class="q-panel-body">
            <div
              v-for="(item, idx) in questionInfo.question"
              :key="idx"
              class="q-pair"
            >
              <div class="q-pair-q">
                <span class="q-pair-tag">问</span>
                <span class="q-pair-text">{{ item.text }}</span>
              </div>
              <div class="q-pair-a">
                <span class="q-pair-tag a">答</span>
                <span class="q-pair-text">{{ item.answer || '暂无答案' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- 场景切换 -->
    <div v-if="sceneStore.currentCityScenes.length > 1" class="scene-switch">
      <button class="switch-btn" @click="handleSwitchScene">
        <span>{{ currentSceneIndex + 1 }} / {{ sceneStore.currentCityScenes.length }}</span>
        <span class="switch-name">{{ currentScene.name }}</span>
      </button>
    </div>

    <!-- 加载 -->
    <transition name="fade">
      <div v-if="loading" class="loading">
        <div class="loading-bar-wrap">
          <div
            class="loading-bar"
            :class="{ indeterminate: loadIndeterminate }"
            :style="{ width: loadPercent + '%' }"
          ></div>
        </div>
        <div class="loading-text">{{ loadingText }}</div>
      </div>
    </transition>

    <!-- 首次漫游操作引导（localStorage 永久记住） -->
    <ControlGuide v-if="showGuide" @dismiss="dismissGuide" />

    <!-- 移动端双摇杆 -->
    <VirtualJoystick
      v-if="isMobile()"
      :enabled="!isModalOpen"
      @move="onJoystickMove"
      @look="onJoystickLook"
    />
    <!-- 移动端竖屏提示 -->
    <div v-if="isMobile() && isPortrait && !landscapeDismissed" class="landscape-hint">
      <span>建议横屏体验</span>
      <button @click="landscapeDismissed = true">知道了</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useSceneStore } from '@/store/scene';
import { useAuthStore } from '@/store/auth';
import { workspaceApi } from '@/api/workspace';
import { dialog } from '@/utils/dialog';
import {
  isFullscreen,
  toggleFullscreen,
  onFullscreenChange
} from '@/utils/fullscreen';
import SceneViewer from '@/components/SceneViewer.vue';
import ControlGuide from '@/components/ControlGuide.vue';
import VirtualJoystick from '@/components/VirtualJoystick.vue';
import { isMobile } from '@/three/utils';

const GUIDE_KEY = 'spaceroam_guide_seen';
const showGuide = ref(false);
const landscapeDismissed = ref(false);
const isPortrait = ref(false);
const updatePortrait = () => {
  isPortrait.value = window.innerHeight > window.innerWidth;
};
const dismissGuide = () => {
  showGuide.value = false;
  try {
    localStorage.setItem(GUIDE_KEY, '1');
  } catch (e) {}
};
const onJoystickMove = ({ x, y }) => viewerRef.value?.setJoystick?.('move', x, y);
const onJoystickLook = ({ x, y }) => viewerRef.value?.setJoystick?.('look', x, y);
const onResetView = () => viewerRef.value?.resetView?.();

const route = useRoute();
const router = useRouter();
const sceneStore = useSceneStore();
const authStore = useAuthStore();
const viewerRef = ref(null);

let engine = null;
// 当前预览工作空间的作者 id：仅作者本人可进入编辑器（普通预览页）
const workspaceOwnerId = ref(null);
// 是否可编辑：需已登录且为项目作者本人
const canEdit = computed(() => {
  if (isPublished.value) return false;
  return !!authStore.isLoggedIn && authStore.user?.id === workspaceOwnerId.value;
});
const modal = ref({ text: '', title: '' });
const currentQuestionIndex = ref(-1);
const questionInfo = ref({ question: [], show: false });

const loading = ref(false);
const loadingText = ref('城市构建中');
const loadPercent = ref(0);
const loadStage = ref('download'); // 'download' | 'parse' | 'done'
const loadIndeterminate = ref(false); // 无总长可显示时不确定动画
const fullscreen = ref(isFullscreen());

const currentScene = computed(() => sceneStore.currentScene || {});
const currentSceneIndex = computed(() =>
  sceneStore.currentCityScenes.findIndex((s) => s.sceneId === sceneStore.currentSceneId)
);
const isModalOpen = computed(
  () => !!(modal.value.text || modal.value.title) || questionInfo.value.show
);

// 公开发布页（/p/:slug）：免登录只读；普通预览页（/preview/:id）走工作空间
const isPublished = computed(() => route.name === 'PublishPreview');
const routeTarget = computed(() =>
  isPublished.value ? route.params.slug : route.params.id
);

// 弹窗打开时禁用场景控制器，关闭后恢复
watch(isModalOpen, (open) => {
  viewerRef.value?.setControllerEnable?.(!open);
});

onMounted(() => {
  initByRouteId(routeTarget.value);
  window.addEventListener('click', handleClick);
  // 任意首次手势（按方向键 / 移动鼠标）也可触发音频解锁，覆盖进来先走再点的场景
  const unlockOnGesture = () => {
    viewerRef.value?.unlockAudio?.();
  };
  window.addEventListener('keydown', unlockOnGesture, { once: true });
  window.addEventListener('mousemove', unlockOnGesture, { once: true });
  // 首次漫游引导：localStorage 永久记住，只在首次展示
  try {
    if (!localStorage.getItem(GUIDE_KEY)) showGuide.value = true;
  } catch (e) {}
  updatePortrait();
  window.addEventListener('resize', updatePortrait);
  // 全屏状态同步（进入全屏隐藏浏览器地址栏，横屏漫游腾出空间）
  fullscreenOff = onFullscreenChange((on) => (fullscreen.value = on));
});

watch(
  routeTarget,
  (target) => {
    if (target && target !== sceneStore.currentWorkspaceId) {
      initByRouteId(target);
    }
  }
);

/**
 * 按路由目标初始化：发布页（/p/:slug）拉公开快照；
 * 工作空间预览：登录用户走本人 / 管理员接口，游客通过公开接口预览内置项目。
 * 已加载同一目标时跳过（引擎就绪/组件复用时避免重复拉取，覆盖本地未保存数据）。
 */
const initByRouteId = async (target) => {
  if (!target) return;
  if (isPublished.value) {
    await loadPublished(target);
    return;
  }
  if (sceneStore.currentWorkspaceId === target) return;
  // 先清空编辑目标，避免渲染上一个工作空间 / demo 的场景（黑屏）
  sceneStore.clearCurrent();
  try {
    // 游客只能访问「内置展示」项目（公开接口）；登录用户加载自己的工作空间
    const { workspace } = authStore.isLoggedIn
      ? await workspaceApi.get(target)
      : await workspaceApi.getPublic(target);
    // 记录作者 id：仅作者本人能在预览页看到「编辑」入口
    workspaceOwnerId.value = workspace.ownerId ?? null;
    if (workspace.data?.cities?.length) {
      sceneStore.loadWorkspaceData(workspace.data, target);
    } else {
      sceneStore.initBlankWorkspace(workspace.name, target);
    }
  } catch (e) {
    dialog.alert(e.message || '加载工作空间失败', { title: '加载失败' });
    router.replace('/');
  }
};

/** 公开发布页：按 slug 加载发布快照 */
const loadPublished = async (slug) => {
  try {
    const { data } = await workspaceApi.getPublished(slug);
    sceneStore.loadWorkspaceData(data, `pub:${slug}`);
  } catch (e) {
    dialog.alert(e.message || '作品加载失败', { title: '加载失败' });
    router.replace('/');
  }
};

let fullscreenOff = null;

onUnmounted(() => {
  window.removeEventListener('click', handleClick);
  window.removeEventListener('resize', updatePortrait);
  fullscreenOff?.();
  fullscreenOff = null;
  // 离开时复位摇杆，避免残留输入
  viewerRef.value?.setJoystick?.('move', 0, 0);
  viewerRef.value?.setJoystick?.('look', 0, 0);
});

// 返回上一页（从编辑器进入预览时回到编辑器；无历史时回首页）
const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/');
  }
};

const handleEngineReady = (e) => {
  engine = e;
  // 场景数据初始化由 onMounted / 路由变化统一驱动（initByRouteId），
  // 这里只负责加载当前场景，避免重复拉取云端数据覆盖本地未保存的修改。
  if (sceneStore.currentSceneId) {
    loadScene();
  }
};

const loadScene = async () => {
  if (!engine) return;
  const cfg = sceneStore.currentScene;
  if (!cfg || !cfg.sceneId) return;
  if (cfg.sceneId === engine.lastSceneId) return; // 同一场景已加载，跳过
  loading.value = true;
  loadPercent.value = 0;
  loadStage.value = 'download';
  loadIndeterminate.value = false;
  resetModal();
  try {
    await engine.setSceneConfig(cfg);
  } finally {
    setTimeout(() => (loading.value = false), 200);
  }
};

// 场景切换（场景选择 / 跳转事件）：整体重建场景
watch(() => sceneStore.currentSceneId, () => engine && loadScene());

const handleClick = (e) => {
  if (!engine) return;
  if (e.target.closest('.topbar, .scene-switch, .modal-mask, .loading, .vjoy, .help-btn, .landscape-hint, .guide-mask')) return;
  // 首次点击：尝试解锁音频（autoplay 限制需要用户交互后才会生效）
  viewerRef.value?.unlockAudio?.();
  const hit = viewerRef.value?.pickNode?.(e.clientX, e.clientY);
  if (hit) handleNodeClick(hit, e);
};

const handleNodeClick = (hit) => {
  const target = hit.sprite || hit.node;
  const { jumpContent, seniorContent, modalContent, audioContent } = target.userData || {};
  const isModal = modalContent && (modalContent.text || modalContent.title);
  const isSenior = seniorContent?.questionList?.length;
  const isJump = jumpContent?.toSceneId;
  // 3D 音频事件：autoplay=false 时点击节点才触发播放
  // （autoplay=true 已由 unlockAudio 在进场景时自动播放，此处不重复触发）
  const isAudio = audioContent?.url;
  if (isAudio && !audioContent.autoplay) {
    viewerRef.value?.playAudioEvent?.(target.userData.nodeName);
  }
  // 弹窗：icon 固定移到屏幕左侧（弹窗居中）；问答：icon 尽量不动，列表在 icon 周围散开
  if (isModal) viewerRef.value?.focusObjectForModal?.(target);
  if (isModal) triggerModal(modalContent);
  if (isJump) triggerJump(jumpContent.toSceneId);
  if (isSenior) triggerQuestion(seniorContent.questionList, target);
};

const triggerModal = (content) => {
  resetModal();
  modal.value = content;
};

const triggerJump = (sceneId) => {
  if (sceneStore.sceneConfig[sceneId]) sceneStore.switchScene(sceneId);
};

const triggerQuestion = (question, target) => {
  resetModal();
  // 与弹窗一致：把 icon 聚焦到屏幕中央
  if (target) viewerRef.value?.focusObjectForModal?.(target);
  questionInfo.value = {
    question: question.map((q) => ({ ...q, answer: q.answer || '暂无答案' })),
    show: true,
    position: null
  };
  currentQuestionIndex.value = 0;
};

const closeModal = () => {
  modal.value = { text: '', title: '' };
  currentQuestionIndex.value = -1;
  questionInfo.value = { question: [], show: false };
  // 关闭弹窗/答案后还原镜头
  viewerRef.value?.restoreCamera?.();
};

const resetModal = () => {
  modal.value = { text: '', title: '' };
  currentQuestionIndex.value = -1;
  questionInfo.value = { question: [], show: false, position: null };
};

const handleSwitchScene = () => {
  const scenes = sceneStore.currentCityScenes;
  const next = (currentSceneIndex.value + 1) % scenes.length;
  sceneStore.switchScene(scenes[next].sceneId);
};

const handleLoadProgress = (d) => {
  if (d.type !== 'model') return;
  if (d.stage === 'parse') {
    loadIndeterminate.value = true;
    loadingText.value = '正在解析 / 加载模型…';
  } else if (d.stage === 'done') {
    loadIndeterminate.value = false;
    loadPercent.value = 100;
    loadingText.value = '加载完成';
  } else if (d.stage === 'download' && d.total > 0) {
    loadIndeterminate.value = false;
    loadPercent.value = Math.min(99, Math.round((d.loaded / d.total) * 100));
    loadingText.value = `正在下载模型 ${loadPercent.value}%`;
  } else if (d.stage === 'download') {
    loadIndeterminate.value = true;
    loadingText.value = '正在下载模型…';
  }
};
</script>

<style lang="scss" scoped>
.preview {
  width: 100%;
  height: 100%;
  position: relative;
  background: #000;
  overflow: hidden;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #fff;
}

.help-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.4);
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  backdrop-filter: blur(8px);

  &:hover { background: rgba(0, 0, 0, 0.7); }
}

.fs-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.4);
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  cursor: pointer;
  backdrop-filter: blur(8px);

  &:hover { background: rgba(0, 0, 0, 0.7); }
  &.on { background: rgba(255, 255, 255, 0.85); color: #111; }
}

.landscape-hint {
  position: fixed;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 13px;
}
.landscape-hint button {
  border: none;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border-radius: 12px;
  padding: 2px 10px;
  font-size: 12px;
  cursor: pointer;
}

.topbar {
  position: absolute;
  top: 16px;
  left: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 50;
  pointer-events: none;

  > * { pointer-events: auto; }
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  color: #fff;
  text-decoration: none;
  font-size: 16px;
  font-family: inherit;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: background 0.15s;

  &:hover { background: rgba(0, 0, 0, 0.7); }
}

.info {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  font-size: 13px;
  backdrop-filter: blur(8px);
  white-space: nowrap;

  .city { color: #fff; }
  .sep { color: rgba(255, 255, 255, 0.4); }
  .scene { color: rgba(255, 255, 255, 0.7); }
}

.editor-link {
  padding: 6px 14px;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  color: #fff;
  text-decoration: none;
  font-size: 13px;
  backdrop-filter: blur(8px);

  &:hover { background: rgba(0, 0, 0, 0.7); }
}

.scene-switch {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
}

.switch-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 18px;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  backdrop-filter: blur(8px);
  transition: background 0.15s;

  span:first-child {
    font-size: 11px;
    letter-spacing: 0.05em;
    color: rgba(255, 255, 255, 0.5);
  }

  .switch-name {
    font-size: 13px;
  }

  &:hover { background: rgba(0, 0, 0, 0.7); }
}

.modal-mask {
  position: absolute;
  inset: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-card {
  width: 520px;
  max-width: 90vw;
  max-height: 80vh;
  background: #fff;
  color: #1a1a1a;
  border-radius: 8px;
  padding: 24px 28px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: column;
  pointer-events: auto;
}

.modal-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.modal-card-title {
  font-size: 18px;
  font-weight: 500;
  color: #1a1a1a;
}

.modal-card-content {
  flex: 1;
  overflow-y: auto;
  font-size: 14px;
  line-height: 1.7;
  color: #444;

  :deep(p) { margin-bottom: 10px; }
  :deep(b) { color: #1a1a1a; font-weight: 600; }
}

.modal-card-actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.btn-text {
  background: none;
  border: none;
  color: #1a1a1a;
  font-size: 13px;
  cursor: pointer;
  padding: 6px 12px;
  font-family: inherit;

  &:hover { color: #4948ff; }
}

// 问答面板：复用 modal-card 的居中容器，仅覆盖内容布局
.q-panel {
  width: 460px;
}

.q-panel-body {
  padding: 8px 4px 4px;
  overflow-y: auto;
  max-height: 60vh;
}

.q-pair {
  padding: 10px 0;
  border-bottom: 1px dashed rgba(0, 0, 0, 0.08);

  &:last-child { border-bottom: none; }
}

.q-pair-q,
.q-pair-a {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  line-height: 1.65;
}

.q-pair-a {
  margin-top: 6px;
  color: #333;
}

.q-pair-tag {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  font-size: 11px;
  border-radius: 4px;
  background: #1a1a1a;
  color: #fff;

  &.a {
    background: #4948ff;
  }
}

.q-pair-text {
  flex: 1;
  word-break: break-word;
}

.loading {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  z-index: 200;
}

.loading-bar-wrap {
  width: 220px;
  height: 4px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.22);
  overflow: hidden;
}

.loading-bar {
  height: 100%;
  border-radius: 2px;
  background: #fff;
  transition: width 0.25s ease;
}

/* 解析/加载阶段：整条不确定动画 */
.loading-bar.indeterminate {
  width: 100% !important;
  background: linear-gradient(90deg, rgba(255,255,255,0.1), #fff, rgba(255,255,255,0.1));
  background-size: 200% 100%;
  animation: loading-shimmer 1.1s linear infinite;
}

@keyframes loading-shimmer {
  to { background-position: -200% 0; }
}

.spinner {
  width: 28px;
  height: 28px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 12px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.7);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
