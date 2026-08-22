<template>
  <div class="editor" @dragover.prevent @drop.prevent>
    <!-- 顶部 -->
    <div class="topbar">
      <div class="left">
        <router-link to="/" class="back">←</router-link>
        <span class="city-name">{{ sceneStore.currentCity?.name }}</span>
      </div>

      <div class="center">
        <select v-model="currentSceneId" class="select" @change="handleSceneChange">
          <option v-for="s in sceneStore.currentCityScenes" :key="s.sceneId" :value="s.sceneId">
            {{ s.name }}{{ s.type === 'main' ? ' · 主' : '' }}
          </option>
        </select>
        <button class="ghost-btn" @click="handleAddScene">+ 新建场景</button>
        <button
          v-if="currentScene.type === 'child'"
          class="ghost-btn danger"
          @click="handleDeleteScene"
        >
          删除
        </button>
      </div>

      <div class="right">
        <!-- 内置展示徽标（管理员标记的项目） -->
        <span v-if="workspaceMeta.isFeatured" class="featured-badge">内置</span>
        <span v-if="saveState === 'unsaved'" class="save-state warn">未保存</span>
        <button
          class="ghost-btn"
          :disabled="saveState === 'saving'"
          @click="handleSave"
        >
          {{ saveState === 'saving' ? '保存中…' : '保存到云端' }}
        </button>
        <div class="btn-tip" :class="{ 'is-disabled': !canRoam }" data-tip="请先添加模型">
          <button
            class="ghost-btn"
            :disabled="!canRoam"
            @click="handlePublish"
          >
            {{ publishInfo?.published ? '重新发布' : '发布' }}
          </button>
        </div>
        <div class="btn-tip" :class="{ 'is-disabled': !canRoam }" data-tip="请先添加模型">
          <button class="primary-btn" :disabled="!canRoam" @click="handlePreview">预览</button>
        </div>
        <button
          class="icon-btn settings-btn"
          title="项目设置"
          @click="handleOpenSettings"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>
        <!-- 已发布卡片：始终展示当前线上版本入口 + 操作（复制 / 恢复 / 删除） -->
        <div
          v-if="publishInfo?.published"
          class="pub-card"
          ref="pubCardRef"
        >
          <button class="pub-link" @click="togglePubMenu">
            <span class="pub-dot"></span>
            <span class="pub-text">{{ shortPubUrl }}</span>
            <span class="pub-caret">▾</span>
          </button>
          <div v-if="pubMenuOpen" class="pub-menu" @click.stop>
            <div class="pub-menu-url" :title="publishInfo.url">{{ publishInfo.url }}</div>
            <div class="pub-menu-meta">v{{ publishInfo.version }} · {{ shortPubTime }}</div>
            <div class="pub-menu-actions">
              <button class="pub-menu-btn" @click="handleCopyPubUrl">复制链接</button>
              <button class="pub-menu-btn" @click="handleRestoreFromPublished">恢复到此版本</button>
              <button class="pub-menu-btn danger" @click="handleUnpublish">删除线上版本</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 初始化加载中：拉取云端数据前不渲染主体，避免先闪过上传空状态 -->
    <div v-if="initLoading" class="empty-main">
      <div class="init-loading">
        <div class="spinner dark"></div>
        <div class="init-loading-text">加载中…</div>
      </div>
    </div>

    <!-- 主体：有模型时显示场景与左右面板 -->
    <div v-else-if="hasModel" class="main">
      <!-- 左侧 -->
      <aside class="left-panel">
        <SceneNodeList @select="handleNodeSelect" />
        <SceneEventList @select="handleEventSelect" @edit="handleEventEdit" @delete="handleDeleteEvent" @add="handleAddEvent" />
      </aside>

      <!-- 中间 -->
      <section class="center-panel" :data-tool="toolbarType">
        <SceneViewer
          ref="viewerRef"
          mode="editor"
          @select="handleSceneSelect"
          @pick-camera="handlePickCamera"
          @add-event-picked="handleAddEventPicked"
          @confirm-event="handleConfirmEvent"
          @event-icon-click="handleEventIconClick"
          @model-added="handleModelAdded"
          @load-progress="handleLoadProgress"
          @ready="handleEngineReady"
          @error="handleEngineError"
        />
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
        <transition name="toast">
          <div v-if="toastShow" class="toast">{{ toastText }}</div>
        </transition>
      </section>

      <!-- 右侧 -->
      <aside class="right-panel">
        <SceneAttr @pick-camera="setPickType('cameraSet')" @upload-model="uploadModalVisible = true" />
      </aside>
    </div>

    <!-- 空状态：场景还没有模型，先上传模型 -->
    <div v-else class="empty-main">
      <div class="empty-card">
        <div class="empty-title">为「{{ currentScene.name || '当前场景' }}」上传模型</div>
        <ModelUploadArea @uploaded="handleModelUploaded" />
      </div>
    </div>

    <ModelUploadModal
      :visible="uploadModalVisible"
      @close="uploadModalVisible = false"
      @uploaded="handleModelUploaded"
    />

    <PublishModal
      :visible="publishModalVisible"
      :url="publishInfo?.url || ''"
      :republished="republished"
      @close="publishModalVisible = false"
      @copied="handleLinkCopied"
    />

    <ProjectSettingsModal
      :visible="settingsModalVisible"
      :name="workspaceMeta.name"
      :desc="workspaceMeta.desc"
      :is-featured="workspaceMeta.isFeatured"
      :is-admin="authStore.isAdmin"
      :saving="settingsSaving"
      :featured-saving="featuredSaving"
      @close="settingsModalVisible = false"
      @save="handleSettingsSave"
      @toggle-featured="handleToggleFeatured"
    />

    <EventEditor
      :visible="eventDialogVisible"
      :bus="eventBus"
      @update:visible="eventDialogVisible = $event"
      @repick="handleEventRepick"
    />
  </div>
</template>

<script setup>
import { ref, shallowRef, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router';
import { useSceneStore } from '@/store/scene';
import { useAuthStore } from '@/store/auth';
import { workspaceApi } from '@/api/workspace';
import { dialog } from '@/utils/dialog';
import SceneViewer from '@/components/SceneViewer.vue';
import SceneAttr from '@/components/SceneAttr.vue';
import SceneEventList from '@/components/SceneEventList.vue';
import SceneNodeList from '@/components/SceneNodeList.vue';
import EventEditor from '@/components/EventEditor.vue';
import ModelUploadArea from '@/components/ModelUploadArea.vue';
import ModelUploadModal from '@/components/ModelUploadModal.vue';
import PublishModal from '@/components/PublishModal.vue';
import ProjectSettingsModal from '@/components/ProjectSettingsModal.vue';

const route = useRoute();
const router = useRouter();
const sceneStore = useSceneStore();
const authStore = useAuthStore();

const viewerRef = ref(null);
const toolbarType = ref('');
const loading = ref(false);
const loadingText = ref('城市构建中');
const loadPercent = ref(0);
const loadStage = ref('download'); // 'download' | 'parse' | 'done'
const loadIndeterminate = ref(false); // 无总长可显示时不确定动画
// 初始化加载中：进入 / 刷新时先拉取云端数据，期间不渲染主体，避免闪过上传空状态
const initLoading = ref(true);
const toastShow = ref(false);
const toastText = ref('');
const eventDialogVisible = ref(false);
const uploadModalVisible = ref(false);
const publishModalVisible = ref(false);
const settingsModalVisible = ref(false);
const settingsSaving = ref(false);
const featuredSaving = ref(false);
const pubMenuOpen = ref(false);
const pubCardRef = ref(null);
// 保存状态：'saved' 已保存 / 'unsaved' 有未保存改动 / 'saving' 保存中。
// 配置改动不自动保存（保留手动「保存到云端」按钮），退出编辑时拦截确认；
// 上传 / 更换模型是重要资源，立即保存。
const saveState = ref('saved');
let skipSaveWatch = false; // 初始化加载云端数据期间不把已保存数据误标为未保存
// 发布状态：{ published, url, version }；republished 标记本次是否为覆盖发布
const publishInfo = ref(null);
const republished = ref(false);
// 用 shallowRef 保存 bus：ref 会对对象做 reactive 包装，会把 bus.pendingEvent（ref）自动解包，
// 导致 EventEditor 中 bus.pendingEvent.value 拿不到数据
const eventBus = shallowRef(null);
// 当前工作空间元信息（名称 / 描述 / 是否内置展示等），进入编辑器时从云端获取
const workspaceMeta = ref({ name: '', desc: '', isFeatured: false });

const hasModel = computed(() => !!sceneStore.currentScene?.modelLinkUrl);
// 预览/发布前置：只需有模型即可（地面节点非必需，无地面时会以虚拟地面 / 飞行模式兜底）
const canRoam = computed(() => hasModel.value);

const currentSceneId = computed({
  get: () => sceneStore.currentSceneId,
  set: (v) => sceneStore.switchScene(v)
});

const currentScene = computed(() => sceneStore.currentScene || {});

let engine = null;

// onMounted / onUnmounted 在下方定义：负责初始化 + beforeunload + 文档点击关闭发布菜单

const handleBeforeUnload = (e) => {
  if (saveState.value === 'unsaved') {
    e.preventDefault();
    e.returnValue = '';
  }
};

// 路由参数变化（同一个 Editor 组件被复用时不会重新 mount，需要手动同步）
watch(
  () => route.params.id,
  (id) => {
    if (id && id !== sceneStore.currentWorkspaceId) {
      initByRouteId(id);
    }
  }
);

/**
 * 按路由 id 初始化：示例（demo_ 前缀）走本地数据，其余从云端加载工作空间。
 * 已加载同一工作空间时跳过（引擎就绪/组件复用时避免重复拉取，覆盖本地未保存数据）。
 */
const initByRouteId = async (id) => {
  if (!id) return;
  // 加载云端数据期间显示初始化 loading，避免旧数据清空后闪过上传空状态
  initLoading.value = true;
  // 初始化期间忽略 store 变化，避免把刚加载的云端数据误标为「未保存」
  skipSaveWatch = true;
  try {
    if (sceneStore.currentWorkspaceId === id) return;
    // 先清空编辑目标，避免渲染上一个工作空间 / demo 的场景（黑屏）
    sceneStore.clearCurrent();
    try {
      const { workspace } = await workspaceApi.get(id);
      // 记录项目元信息（名称 / 描述 / 是否内置展示），供顶栏徽标 / 项目设置使用
      workspaceMeta.value = {
        name: workspace.name || '',
        desc: workspace.desc || '',
        isFeatured: !!workspace.isFeatured
      };
      if (workspace.data?.cities?.length) {
        sceneStore.loadWorkspaceData(workspace.data, id);
      } else {
        // 空白工作空间：初始化默认城市结构
        sceneStore.initBlankWorkspace(workspace.name, id);
      }
      fetchPublishStatus();
    } catch (e) {
      dialog.alert(e.message || '加载工作空间失败', { title: '加载失败' });
      router.replace('/');
    }
  } finally {
    skipSaveWatch = false;
    saveState.value = 'saved';
    initLoading.value = false;
  }
};

const handleEngineReady = (e) => {
  engine = e;
  // 把 viewer 暴露的 bus 缓存到本地，事件编辑器需要调用 bus 上的桥接 API
  eventBus.value = viewerRef.value?.getBus?.() || null;
  // 场景数据初始化由 onMounted / 路由变化统一驱动（initByRouteId），
  // 这里只负责加载当前场景，避免重复拉取云端数据覆盖本地未保存的修改。
  if (sceneStore.currentSceneId) {
    loadScene();
  }
};

// 完整加载当前场景（场景切换 / 模型变更时调用）
const loadScene = async (force = false) => {
  if (!engine) return;
  const cfg = sceneStore.currentScene;
  if (!cfg || !cfg.sceneId) return;
  if (!force && cfg.sceneId === engine.lastSceneId) return; // 同一场景已加载，跳过
  loading.value = true;
  loadPercent.value = 0;
  loadStage.value = 'download';
  loadIndeterminate.value = false;
  try {
    await engine.setSceneConfig(cfg);
  } finally {
    setTimeout(() => (loading.value = false), 200);
  }
};

/**
 * 模型上传完成（空状态首次上传 / 弹窗更换共用）。
 * 更换弹窗内已确认清空配置，这里直接应用。
 * 模型是重要资源：上传后立即保存到云端，刷新 / 退出不丢失。
 */
const handleModelUploaded = (meta) => {
  sceneStore.replaceSceneModel(meta.url, meta);
  loadScene(true);
  handleSave();
};

const handleEngineError = () => {
  showToast('模型加载失败，请检查文件格式或资源是否完整');
};

// 场景切换：整体重建场景（模型 / 灯光 / HDR 一次性应用）
watch(
  () => sceneStore.currentSceneId,
  () => {
    if (engine) loadScene();
  }
);

// 实时编辑字段（灯光 / 色调 / HDR）：增量更新，不重载模型。
// 单独监听，避免编辑弹窗里输入文字时触发场景重建。
watch(
  () => {
    const cfg = sceneStore.sceneConfig[sceneStore.currentSceneId];
    if (!cfg) return null;
    return {
      hdrPic: cfg.hdrPic,
      toneMapping: cfg.toneMapping,
      toneMappingExposure: cfg.toneMappingExposure,
      ambientColor: cfg.ambientColor,
      ambientIntensity: cfg.ambientIntensity,
      directColor: cfg.directColor,
      directIntensity: cfg.directIntensity,
      lightOpen: cfg.lightOpen
    };
  },
  (v) => {
    if (engine && v) engine.updateLive(v);
  },
  { deep: true }
);

// 节点显隐 / 初始视角标记：模型加载后生效，随编辑实时同步
watch(
  () => sceneStore.currentScene?.hideNodes,
  (v) => engine?.setNodesVisible(v || [])
);

watch(
  () => sceneStore.currentScene?.cameraPosition,
  (v) => {
    if (!engine) return;
    if (v) engine.setCameraMarker(v);
    else engine.clearCameraMarker();
  }
);

// 当前编辑节点变化时同步高亮到引擎
watch(
  () => sceneStore.currentScene?.currentNodeInEdit,
  (name) => {
    if (engine) engine.setHighlightNode(name || '');
  }
);

// 可编辑配置变化跟踪（忽略 currentNodeInEdit 纯交互选中状态）：标记为「未保存」。
// 配置不自动保存，等待手动保存 / 退出拦截。
const editableSig = computed(() => {
  const sig = {};
  const cfg = sceneStore.sceneConfig;
  for (const id in cfg) {
    const { currentNodeInEdit, ...rest } = cfg[id] || {};
    sig[id] = rest;
  }
  return sig;
});
watch(
  editableSig,
  () => {
    if (skipSaveWatch || saveState.value === 'saving') return;
    saveState.value = 'unsaved';
  },
  { deep: true }
);

// 离开编辑器（返回列表 / 切到其它工作空间）时，若有未保存改动，拦截确认。
// 预览不算退出编辑：预览与编辑共用同一份 store 数据，返回后改动仍在。
onBeforeRouteLeave(async (to) => {
  if (saveState.value !== 'unsaved') return true;
  if (to.name === 'Preview') return true;
  return dialog.confirm('有未保存的配置改动，离开后将丢失。确定要离开吗？', {
    title: '未保存的修改',
    danger: true,
    okText: '放弃并离开'
  });
});

const setPickType = (type) => {
  toolbarType.value = type;
  viewerRef.value?.setPickType(type === 'cameraSet' ? 2 : 0);
  if (type === 'cameraSet') {
    showToast('点击拾取初始视角（可地面，也可模型表面）');
  }
};

// 3D 场景点击：仅选中节点并高亮，不打开事件弹窗
const handleSceneSelect = (name) => {
  sceneStore.setNodeInEdit(name);
};

// 事件列表条目点击：仅选中并高亮对应节点/点
const handleEventSelect = (name) => {
  sceneStore.setNodeInEdit(name);
};

// 点击场景中的事件图标：装载该事件并打开编辑弹窗（音频/弹窗/问答/跳转都走这里）
const handleEventIconClick = (key) => {
  sceneStore.setNodeInEdit(key);
  // 优先传 store 最新事件数据，避免引擎快照落后导致弹窗内容缺失（如只剩标题）
  viewerRef.value?.loadEventForEdit(key, sceneStore.currentScene?.eventList?.[key]);
  eventDialogVisible.value = true;
};

// 事件列表「编辑」按钮：装载事件数据并打开编辑弹窗
const handleEventEdit = (name) => {
  sceneStore.setNodeInEdit(name);
  viewerRef.value?.loadEventForEdit(name, sceneStore.currentScene?.eventList?.[name]);
  eventDialogVisible.value = true;
};

// 编辑弹窗「更换节点/更换位置」：关闭弹窗（保留待编辑数据），进入拾取模式重选目标
const handleEventRepick = (kind) => {
  eventDialogVisible.value = false;
  toolbarType.value = kind === 'point' ? 'addEventPoint' : 'addEventNode';
  viewerRef.value?.rePickTarget(kind);
  showToast(
    kind === 'point' ? '点击模型表面选择新位置' : '点击模型中的节点作为新目标'
  );
};

// 点击节点列表时：仅选中节点，不创建事件、不打开弹窗
const handleNodeSelect = (name) => {
  sceneStore.setNodeInEdit(name);
};

// 事件列表「添加事件」：进入拾取模式，用户在 3D 场景中点击后打开编辑器
const handleAddEvent = (kind) => {
  toolbarType.value = kind === 'point' ? 'addEventPoint' : 'addEventNode';
  viewerRef.value?.enterAddEventMode(kind);
  showToast(
    kind === 'point' ? '点事件：在模型表面点击选择位置' : '节点事件：点击模型中的节点'
  );
};

// 拾取完成：打开事件编辑弹窗（事件数据暂存在 Engine，确认才落库）
const handleAddEventPicked = (event) => {
  // 兜底：引擎就绪回调可能未执行（如 HMR），确保 bus 已桥接
  if (!eventBus.value) eventBus.value = viewerRef.value?.getBus?.() || null;
  // 新目标若已挂有其它事件（非自身），提示确认后将被覆盖
  if (event) {
    const list = sceneStore.currentScene?.eventList || {};
    const key = event._editKey || (event?.target ? (typeof event.target === 'string' ? event.target : `point_${event.target.x.toFixed(2)}_${event.target.y.toFixed(2)}_${event.target.z.toFixed(2)}`) : '');
    if (key && key !== event._previousKey && list[key]) {
      showToast(`目标「${key}」已有事件，确认后将覆盖`);
    }
  }
  eventDialogVisible.value = true;
};

// 确认事件：SceneEngine 通过 bus 发出 confirm-event，写入 store
const handleConfirmEvent = ({ key, event, previousKey }) => {
  // 编辑中更换过目标：删除旧位置的事件，避免重复
  if (previousKey && previousKey !== key) {
    sceneStore.deleteEvent(previousKey);
  }
  sceneStore.upsertEvent(key, event);
  eventDialogVisible.value = false;
  toolbarType.value = '';
  // 刷新场景中的事件图标
  viewerRef.value?.refreshEditorEventIcons(sceneStore.currentScene?.eventList || {});
};

const handlePickCamera = (data) => {
  toolbarType.value = '';
  viewerRef.value?.setPickType(0);
  // 引擎已把拾取限制在地面节点表面，这里直接落库
  sceneStore.setCameraPosition({
    x: data.point.x,
    y: data.point.y,
    z: data.point.z
  });
  showToast('初始视角已设置');
};

const handleModelAdded = (nodes) => sceneStore.setCurrentNodeList(nodes);

const handleLoadProgress = (d) => {
  if (d.type !== 'model') return;
  loadStage.value = d.stage || 'download';
  if (d.stage === 'done') {
    loadIndeterminate.value = false;
    loadPercent.value = 100;
    loadingText.value = '加载完成';
  } else if (d.stage === 'parse') {
    loadIndeterminate.value = true;
    loadingText.value = '正在解析 / 加载模型…';
  } else if (d.stage === 'download') {
    if (d.total > 0) {
      loadIndeterminate.value = false;
      const pct = Math.min(99, Math.round((d.loaded / d.total) * 100));
      loadPercent.value = pct;
      loadingText.value = `正在下载模型 ${pct}%`;
    } else {
      loadIndeterminate.value = true; // 总长未知，仅不确定动画
      loadingText.value = '正在下载模型…';
    }
  }
};

const handleDeleteEvent = async (name) => {
  const ok = await dialog.confirm('确定删除该事件？', { title: '删除事件', danger: true, okText: '删除' });
  if (ok) {
    sceneStore.deleteEvent(name);
    viewerRef.value?.refreshEditorEventIcons(sceneStore.currentScene?.eventList || {});
  }
};

const handleSceneChange = () => {
  toolbarType.value = '';
  viewerRef.value?.setPickType(0);
};

const handleAddScene = async () => {
  const name = await dialog.prompt('请输入子场景名称。', {
    title: '新建场景',
    placeholder: '场景名称'
  });
  if (name) sceneStore.addChildScene(name);
};

const handleDeleteScene = async () => {
  const ok = await dialog.confirm(
    `确定删除场景「${currentScene.value.name}」？`,
    { title: '删除场景', danger: true, okText: '删除' }
  );
  if (ok) {
    sceneStore.deleteScene(currentSceneId.value);
  }
};

const handlePreview = () => {
  router.push({ name: 'Preview', params: { id: route.params.id } });
};

/**
 * 保存当前工作空间到云端。
 * @returns {Promise<boolean>} 是否保存成功
 */
const handleSave = async () => {
  if (!route.params.id || saveState.value === 'saving') return true;
  saveState.value = 'saving';
  try {
    await workspaceApi.update(route.params.id, {
      name: sceneStore.currentCity?.name || '未命名空间',
      data: sceneStore.exportData()
    });
    saveState.value = 'saved';
    showToast('已保存到云端');
    return true;
  } catch (e) {
    saveState.value = 'unsaved';
    if (e.status === 401) {
      authStore.logout();
      router.push({ name: 'Login', query: { redirect: route.fullPath } });
    } else {
      showToast(e.message || '保存失败');
    }
    return false;
  }
};

/**
 * 查询当前工作空间的发布状态（决定按钮文案与是否覆盖发布）
 */
const fetchPublishStatus = async () => {
  try {
    publishInfo.value = await workspaceApi.publishStatus(route.params.id);
  } catch {
    publishInfo.value = null; // 静默失败，不阻塞编辑
  }
};

/**
 * 发布 / 重新发布：后端复制模型到发布目录并生成快照，
 * 链接不变，返回 { slug, url, version }
 */
const handlePublish = async () => {
  // 发布基于云端数据：有未保存改动时先保存，保证发布的是最新配置
  if (saveState.value === 'unsaved' && !(await handleSave())) {
    return; // 保存失败，中止发布
  }
  try {
    const wasPublished = !!publishInfo.value?.published;
    const res = await workspaceApi.publish(route.params.id);
    republished.value = wasPublished;
    // 重新拉一次状态拿到发布时间戳（让「已发布」卡显示 v + 时间）
    await fetchPublishStatus();
    publishModalVisible.value = true;
  } catch (e) {
    if (e.status === 401) {
      authStore.logout();
      router.push({ name: 'Login', query: { redirect: route.fullPath } });
    } else {
      showToast(e.message || '发布失败');
    }
  }
};

let toastTimer = null;
const showToast = (text) => {
  toastText.value = text;
  toastShow.value = true;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastShow.value = false), 2400);
};

// PublishModal「复制链接」成功后弹出成功提示（复用顶栏 toast）
const handleLinkCopied = () => {
  showToast('发布链接已复制');
};

// 顶栏「已发布」卡：始终展示当前线上版本入口，下拉菜单承载复制 / 恢复 / 删除。
// 顶栏按钮区不能再加更多按钮，避免视觉噪音。
const shortPubUrl = computed(() => {
  const u = publishInfo.value?.url || '';
  return u || '';
});
const shortPubTime = computed(() => {
  const t = publishInfo.value?.publishedAt;
  if (!t) return '';
  // SQLite 输出形如 "2026-08-09 14:23:01"
  return String(t).replace('T', ' ').slice(0, 16);
});
const togglePubMenu = () => {
  pubMenuOpen.value = !pubMenuOpen.value;
};
const closePubMenu = () => {
  pubMenuOpen.value = false;
};
// 简单全屏 click 兜底：点击菜单外区域关闭
const handleDocClickForPub = (e) => {
  if (!pubMenuOpen.value) return;
  if (pubCardRef.value && !pubCardRef.value.contains(e.target)) closePubMenu();
};

// 复制发布链接到剪贴板。剪贴板 API 在不安全上下文（http）下可能不可用，兼容回退
const handleCopyPubUrl = async () => {
  const url = publishInfo.value?.url || '';
  if (!url) return;
  // 完整 URL = 当前 origin + 相对路径，方便用户直接分发
  const fullUrl = `${window.location.origin}${url}`;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(fullUrl);
    } else {
      const ta = document.createElement('textarea');
      ta.value = fullUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast('已复制发布链接');
    closePubMenu();
  } catch {
    showToast('复制失败，请手动选择链接');
  }
};

// 删除线上版本：删 published 行 + 发布目录。模型 / 草稿不动，作者可继续编辑。
const handleUnpublish = async () => {
  const ok = await dialog.confirm(
    '将删除线上版本与对应资源，访问链接会立即失效。本地草稿与模型不会被删除。',
    { title: '删除线上版本', danger: true, okText: '确认删除' }
  );
  if (!ok) return;
  try {
    await workspaceApi.unpublish(route.params.id);
    publishInfo.value = null;
    closePubMenu();
    showToast('线上版本已删除');
  } catch (e) {
    showToast(e.message || '删除失败');
  }
};

// 把线上版本恢复到本地草稿：用 published.data 覆盖 workspaces.data，
// 把 /pub/<slug>/ 重写回 /uploads/，下次加载即可使用原上传资源继续编辑。
const handleRestoreFromPublished = async () => {
  const ok = await dialog.confirm(
    '将用线上版本完全覆盖当前云端草稿（包括模型、事件、场景配置），本地未保存的改动会丢失。是否继续？',
    { title: '恢复到线上版本', danger: true, okText: '确认恢复' }
  );
  if (!ok) return;
  try {
    await workspaceApi.restoreFromPublished(route.params.id);
    // 重置 store + 重新拉取，恢复后再清「未保存」标记
    sceneStore.clearCurrent();
    const { workspace } = await workspaceApi.get(route.params.id);
    if (workspace.data?.cities?.length) {
      sceneStore.loadWorkspaceData(workspace.data, route.params.id);
    } else {
      sceneStore.initBlankWorkspace(workspace.name, route.params.id);
    }
    // 刷新项目元信息
    workspaceMeta.value = {
      name: workspace.name || '',
      desc: workspace.desc || '',
      isFeatured: !!workspace.isFeatured
    };
    saveState.value = 'saved';
    closePubMenu();
    showToast('已恢复到线上版本');
  } catch (e) {
    showToast(e.message || '恢复失败');
  }
};

// 顶栏项目设置图标：打开项目设置弹窗
const handleOpenSettings = () => {
  settingsModalVisible.value = true;
};

// 项目设置弹窗「保存」：更新项目名称与描述，同时同步到场景城市名称
const handleSettingsSave = async ({ name, desc }) => {
  if (settingsSaving.value) return;
  settingsSaving.value = true;
  try {
    await workspaceApi.update(route.params.id, {
      name,
      desc
    });
    workspaceMeta.value.name = name;
    workspaceMeta.value.desc = desc;
    // 同步当前城市显示名，保持顶栏 / 列表一致
    if (sceneStore.currentCity) {
      sceneStore.currentCity.name = name;
    }
    settingsModalVisible.value = false;
    showToast('项目设置已保存');
  } catch (e) {
    if (e.status === 401) {
      authStore.logout();
      router.push({ name: 'Login', query: { redirect: route.fullPath } });
    } else {
      showToast(e.message || '保存失败');
    }
  } finally {
    settingsSaving.value = false;
  }
};

// 设为 / 取消「内置展示」（仅管理员）：项目进入首页，所有访客可预览
// 在项目设置弹窗内操作，弹窗保持打开，状态即时刷新
const handleToggleFeatured = async () => {
  if (featuredSaving.value) return;
  const next = !workspaceMeta.value.isFeatured;
  featuredSaving.value = true;
  try {
    const res = await workspaceApi.setFeatured(route.params.id, next);
    workspaceMeta.value.isFeatured = res.isFeatured;
    showToast(next ? '已设为内置展示' : '已取消内置展示');
  } catch (e) {
    if (e.status === 401) {
      authStore.logout();
      router.push({ name: 'Login', query: { redirect: route.fullPath } });
    } else {
      showToast(e.message || '操作失败');
    }
  } finally {
    featuredSaving.value = false;
  }
};

onMounted(() => {
  initByRouteId(route.params.id);
  // 刷新 / 关闭标签页时若有未保存改动，浏览器原生确认
  window.addEventListener('beforeunload', handleBeforeUnload);
  document.addEventListener('click', handleDocClickForPub);
});

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
  document.removeEventListener('click', handleDocClickForPub);
});
</script>

<style lang="scss" scoped>
.editor {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  color: #1a1a1a;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.topbar {
  height: 52px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  border-bottom: 1px solid #e8e8e6;
  flex-shrink: 0;

  .left,
  .center,
  .right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  // 三段式布局：左右各占 flex 1，中间始终居中
  .left {
    flex: 1;
    justify-content: flex-start;
    min-width: 0;
  }

  .center {
    flex: 1;
    justify-content: center;
    min-width: 0;
  }

  .right {
    flex: 1;
    justify-content: flex-end;
    min-width: 0;
  }

  .btn-tip {
    position: relative;
    display: inline-flex;

    // 禁用态（未设置地面节点）下 hover 显示提示；disabled 按钮自身不触发 hover，
    // 因此提示挂在外层容器上
    &.is-disabled::after {
      content: attr(data-tip);
      position: absolute;
      top: calc(100% + 6px);
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
      padding: 4px 8px;
      font-size: 12px;
      line-height: 1.4;
      color: #fff;
      background: rgba(0, 0, 0, 0.78);
      border-radius: 4px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.15s;
      z-index: 20;
    }

    &.is-disabled:hover::after {
      opacity: 1;
    }
  }

  .save-state {
    font-size: 12px;
    color: #999;

    &.warn {
      color: #b45309;
    }
  }

  // 内置展示徽标
  .featured-badge {
    font-size: 11px;
    color: #166534;
    background: #dcfce7;
    border: 1px solid #bbf7d0;
    border-radius: 4px;
    padding: 2px 6px;
    margin-left: 4px;
  }

  // 已发布卡：紧凑型入口，展示线上版本链接，下拉菜单承载操作
  .pub-card {
    position: relative;
    margin-left: 4px;
  }

  .pub-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border: 1px solid #16a34a;
    border-radius: 6px;
    background: #f0fdf4;
    color: #166534;
    font-size: 12px;
    cursor: pointer;
    max-width: 220px;

    &:hover {
      background: #dcfce7;
    }
  }

  .pub-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #16a34a;
    flex-shrink: 0;
  }

  .pub-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 160px;
  }

  .pub-caret {
    font-size: 10px;
    line-height: 1;
  }

  .pub-menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    width: 260px;
    background: #fff;
    border: 1px solid #e8e8e6;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
    padding: 12px;
    z-index: 30;
  }

  .pub-menu-url {
    font-size: 12px;
    color: #166534;
    word-break: break-all;
    background: #f0fdf4;
    border-radius: 4px;
    padding: 6px 8px;
    margin-bottom: 6px;
  }

  .pub-menu-meta {
    font-size: 11px;
    color: #999;
    margin-bottom: 10px;
  }

  .pub-menu-actions {
    display: flex;
    flex-direction: column;
    gap: 4px;
    border-top: 1px solid #f0f0ee;
    padding-top: 10px;
  }

  .pub-menu-btn {
    text-align: left;
    padding: 6px 8px;
    background: transparent;
    border: none;
    border-radius: 4px;
    font-size: 13px;
    color: #1a1a1a;
    cursor: pointer;

    &:hover {
      background: #fafaf9;
    }

    &.danger {
      color: #b91c1c;

      &:hover {
        background: #fef2f2;
      }
    }
  }
}

.back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  color: #1a1a1a;
  text-decoration: none;
  font-size: 16px;

  &:hover {
    background: #f5f5f4;
  }
}

.city-name {
  font-size: 14px;
  font-weight: 500;
  margin-left: 4px;
}

.select {
  appearance: none;
  -webkit-appearance: none;
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 5px;
  padding: 5px 28px 5px 10px;
  font-size: 13px;
  font-family: inherit;
  color: #1a1a1a;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%236b6b6b' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;

  &:hover { border-color: #1a1a1a; }
  &:focus { outline: none; border-color: #1a1a1a; }
}

.ghost-btn {
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 5px;
  padding: 5px 12px;
  font-size: 13px;
  font-family: inherit;
  color: #1a1a1a;
  cursor: pointer;
  transition: all 0.15s;

  &:hover { border-color: #1a1a1a; }

  &.danger { color: #c4314b; &:hover { border-color: #c4314b; } }
}

.primary-btn {
  background: #1a1a1a;
  border: 1px solid #1a1a1a;
  border-radius: 5px;
  padding: 5px 14px;
  font-size: 13px;
  font-family: inherit;
  color: #fff;
  cursor: pointer;

  &:hover { background: #000; }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid #d8d8d6;
  border-radius: 5px;
  background: #fff;
  color: #1a1a1a;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: #1a1a1a;
    background: #fafaf9;
  }
}

.main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

// 空状态：场景未上传模型时的上传界面
.empty-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #fafaf9;
  overflow: auto;
}

.empty-card {
  width: 640px;
  max-width: 100%;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 16px;
  text-align: center;
}

.left-panel {
  width: 300px;
  background: #fafaf9;
  border-right: 1px solid #e8e8e6;
  overflow-y: auto;
  flex-shrink: 0;
}

.center-panel {
  flex: 1;
  position: relative;
  background: #000;
  overflow: hidden;
}

// 根据当前工具切换鼠标光标（拾取初始视角时为 cell）
.center-panel[data-tool=""] {
  cursor: pointer;
}

.center-panel[data-tool="cameraSet"] {
  cursor: cell;
}

.center-panel[data-tool="addEventPoint"] {
  cursor: crosshair;
}

.center-panel[data-tool="addEventNode"] {
  cursor: pointer;
}

.center-panel[data-tool] :deep(canvas) {
  cursor: inherit;
}

.right-panel {
  width: 320px;
  background: #fafaf9;
  border-left: 1px solid #e8e8e6;
  overflow-y: auto;
  flex-shrink: 0;
}

.loading {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: #fff;
  pointer-events: none;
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
}

// 初始化加载（进入/刷新拉取云端数据期间）：
// 直接静态布局在浅色背景上，与模型加载的浮层 loading 区分
.init-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: #999;
  font-size: 13px;
}

.spinner.dark {
  border-color: #e5e5e4;
  border-top-color: #b45309;
}

.toast {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 10px 18px;
  background: rgba(0, 0, 0, 0.85);
  color: #fff;
  font-size: 13px;
  border-radius: 4px;
  z-index: 50;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
}
</style>
