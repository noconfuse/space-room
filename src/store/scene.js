import { defineStore } from 'pinia';

/**
 * 创建默认场景配置
 */
const createDefaultScene = (sceneId, type = 'main') => ({
  sceneId,
  type,
  name: type === 'main' ? '主场景' : '子场景',
  modelLinkUrl: '',
  modelExt: '',
  modelFileName: '',
  hdrPic: '',
  toneMapping: 4,
  toneMappingExposure: 1,
  ambientColor: '#ffffff',
  ambientIntensity: 0.3,
  directColor: '#ffffff',
  directIntensity: 2,
  lightOpen: 1,
  currentNodeInEdit: '',
  hideNodes: [],
  cameraPosition: null,
  groundNode: '',
  roamMode: 'ground',
  eventList: {}
});

export const useSceneStore = defineStore('scene', {
  state: () => ({
    cities: [],
    currentCityId: '',
    currentSceneId: '',
    currentWorkspaceId: '', // 当前已加载的云端工作空间 id（用于跳过重复拉取，避免覆盖本地未保存数据）
    sceneConfig: {},
    currentNodeList: [] // 模型节点树（来自 Three.js）
  }),

  getters: {
    currentCity: (state) => state.cities.find((c) => c.id === state.currentCityId),
    currentScene: (state) => state.sceneConfig[state.currentSceneId] || {},
    currentEvent(state) {
      const scene = this.currentScene;
      const nodeName = scene?.currentNodeInEdit;
      if (!nodeName) return null;
      return scene.eventList?.[nodeName];
    },
    currentCityScenes(state) {
      return Object.entries(state.sceneConfig)
        .filter(([id]) => id.startsWith(state.currentCityId))
        .map(([sceneId, cfg]) => ({ sceneId, ...cfg }));
    }
  },

  actions: {
    /**
     * 清空当前编辑目标（cities / sceneConfig 保留），
     * 进入页面加载数据前调用，避免渲染上一个工作空间或 demo 的场景。
     */
    clearCurrent() {
      this.currentCityId = '';
      this.currentSceneId = '';
      this.currentWorkspaceId = '';
    },

    /**
     * 初始化空白工作空间（新建后首次进入编辑器时使用）
     */
    initBlankWorkspace(name, workspaceId = '') {
      const cityId = `ws_${Date.now()}`;
      const sceneId = `${cityId}_main`;
      this.cities = [
        {
          id: cityId,
          name: name || '未命名空间',
          desc: '',
          createdAt: Date.now()
        }
      ];
      this.sceneConfig = {};
      const scene = createDefaultScene(sceneId, 'main');
      this.sceneConfig[sceneId] = scene;
      this.currentCityId = cityId;
      this.currentSceneId = sceneId;
      this.currentWorkspaceId = workspaceId || '';
    },

    /**
     * 从云端工作空间加载数据
     * @param {{ cities, sceneConfig, currentCityId, currentSceneId }} data
     */
    loadWorkspaceData(data, workspaceId = '') {
      if (!data || !data.cities) return;
      this.cities = data.cities;
      this.sceneConfig = data.sceneConfig || {};
      this.currentCityId = data.currentCityId || this.cities[0]?.id || '';
      this.currentSceneId =
        data.currentSceneId || this.currentCityScenes[0]?.sceneId || '';
      this.currentWorkspaceId = workspaceId || '';
    },

    /**
     * 导出当前完整配置（供云端保存）
     */
    exportData() {
      return {
        cities: this.cities,
        sceneConfig: this.sceneConfig,
        currentCityId: this.currentCityId,
        currentSceneId: this.currentSceneId
      };
    },

    // 保留 persist 作为 no-op，未来若要重新启用 localStorage 只需恢复此方法即可
    persist() {},

    switchCity(id) {
      const city = this.cities.find((c) => c.id === id);
      if (!city) return;
      this.currentCityId = id;
      const cityScenes = this.currentCityScenes;
      this.currentSceneId = cityScenes[0]?.sceneId || '';
    },

    switchScene(sceneId) {
      if (this.sceneConfig[sceneId]) {
        this.currentSceneId = sceneId;
      }
    },

    updateCurrentScene(data) {
      const id = this.currentSceneId;
      if (!id) return;
      this.sceneConfig[id] = { ...this.sceneConfig[id], ...data };
    },

    /**
     * 更换 / 移除当前场景的模型。
     * 模型节点结构会随之变化，旧节点上绑定的事件、地面节点、初始视角、
     * 隐藏节点等全部失效，因此一并重置；灯光 / HDR / 色调与模型无关，保留。
     * @param {string} modelLinkUrl 新模型地址；传空字符串表示移除模型
     * @param {{ ext?: string, name?: string }} meta 模型格式与显示名（上传时提供）
     */
    replaceSceneModel(modelLinkUrl, meta = {}) {
      const scene = this.sceneConfig[this.currentSceneId];
      if (!scene) return;
      scene.modelLinkUrl = modelLinkUrl;
      scene.modelExt = meta.ext || '';
      scene.modelFileName = meta.name || '';
      scene.eventList = {};
      scene.groundNode = '';
      scene.cameraPosition = null;
      scene.hideNodes = [];
      scene.currentNodeInEdit = '';
    },

    setCurrentNodeList(nodes) {
      this.currentNodeList = nodes;
    },

    /**
     * 设置当前编辑节点（仅选中，不自动创建事件）
     */
    setNodeInEdit(nodeName) {
      const scene = this.sceneConfig[this.currentSceneId];
      if (!scene) return;
      const oldNodeName = scene.currentNodeInEdit;

      if (oldNodeName && oldNodeName !== nodeName) {
        const oldEvent = scene.eventList?.[oldNodeName];
        if (oldEvent && this.isEmptyEvent(oldEvent)) {
          delete scene.eventList[oldNodeName];
        }
      }

      scene.currentNodeInEdit = nodeName;
    },

    /**
     * 写入 / 更新事件（覆盖式）。SceneEngine 确认弹窗后调用。
     * SceneEngine 持有"待编辑事件"对象，期间不入库，关闭则丢弃。
     * key: 节点事件 = 节点名；点事件 = SceneEngine 编码后的点 key。
     */
    upsertEvent(key, eventData) {
      const scene = this.sceneConfig[this.currentSceneId];
      if (!scene || !key) return;
      if (!scene.eventList) scene.eventList = {};
      scene.eventList[key] = { ...eventData };
    },

    isEmptyEvent(event) {
      return (
        !event.jumpContent?.toSceneId &&
        !event.modalContent?.text &&
        !event.modalContent?.title &&
        !event.seniorContent?.audioUrl &&
        !(event.seniorContent?.questionList?.length > 0) &&
        !event.audioContent?.url
      );
    },

    updateCurrentEvent(data) {
      const scene = this.sceneConfig[this.currentSceneId];
      const nodeName = scene?.currentNodeInEdit;
      if (!scene || !nodeName) return;
      scene.eventList[nodeName] = { ...scene.eventList[nodeName], ...data };
    },

    updateCurrentEventType(type) {
      const scene = this.sceneConfig[this.currentSceneId];
      const nodeName = scene?.currentNodeInEdit;
      if (!scene || !nodeName) return;
      scene.eventList[nodeName].type = type;
    },

    updateCurrentEventModal(modalContent) {
      const scene = this.sceneConfig[this.currentSceneId];
      const nodeName = scene?.currentNodeInEdit;
      if (!scene || !nodeName) return;
      scene.eventList[nodeName].modalContent = modalContent;
    },

    updateCurrentEventJump(jumpContent) {
      const scene = this.sceneConfig[this.currentSceneId];
      const nodeName = scene?.currentNodeInEdit;
      if (!scene || !nodeName) return;
      scene.eventList[nodeName].jumpContent = jumpContent;
    },

    updateCurrentEventSenior(seniorContent) {
      const scene = this.sceneConfig[this.currentSceneId];
      const nodeName = scene?.currentNodeInEdit;
      if (!scene || !nodeName) return;
      scene.eventList[nodeName].seniorContent = seniorContent;
    },

    deleteEvent(nodeName) {
      const scene = this.sceneConfig[this.currentSceneId];
      if (!scene?.eventList?.[nodeName]) return;
      delete scene.eventList[nodeName];
      if (scene.currentNodeInEdit === nodeName) {
        scene.currentNodeInEdit = '';
      }
    },

    addChildScene(name) {
      const id = `${this.currentCityId}_scene_${Date.now()}`;
      this.sceneConfig[id] = createDefaultScene(id, 'child');
      this.sceneConfig[id].name = name;
      this.currentSceneId = id;
      return this.sceneConfig[id];
    },

    deleteScene(sceneId) {
      const scene = this.sceneConfig[sceneId];
      if (!scene || scene.type === 'main') return;
      delete this.sceneConfig[sceneId];
      Object.values(this.sceneConfig).forEach((s) => {
        Object.values(s.eventList || {}).forEach((e) => {
          if (e.jumpContent?.toSceneId === sceneId) e.jumpContent.toSceneId = '';
        });
      });
      if (this.currentSceneId === sceneId) {
        this.currentSceneId = this.currentCityScenes[0]?.sceneId || '';
      }
    },

    setHideNodes(hideNodes) {
      const scene = this.sceneConfig[this.currentSceneId];
      if (scene) {
        scene.hideNodes = hideNodes;
      }
    },

    setGroundNode(groundNode) {
      const scene = this.sceneConfig[this.currentSceneId];
      if (scene) {
        scene.groundNode = groundNode;
      }
    },

    setCameraPosition(position) {
      const scene = this.sceneConfig[this.currentSceneId];
      if (scene) {
        scene.cameraPosition = position;
      }
    },

    /**
     * 导出当前选中城市的配置
     */
    exportCity() {
      const scenes = {};
      Object.entries(this.sceneConfig).forEach(([id, cfg]) => {
        if (id.startsWith(this.currentCityId)) scenes[id] = cfg;
      });
      return {
        cities: this.cities.filter((c) => c.id === this.currentCityId),
        sceneConfig: scenes
      };
    }
  }
});