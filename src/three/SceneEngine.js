import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MathUtils } from 'three';
import * as TWEEN from '@tweenjs/tween.js';

import { loadModel, loadHDR } from './loaders';
import InteractSprite from './InteractSprite';
import CustomControls from './CustomControls';
import { CAMERA_HEIGHT } from './constants';

const triggerEvent = Symbol('triggerEvent');

// 事件/节点高亮统一颜色（黄色）
const HIGHLIGHT_COLOR = 0xffd400;

/**
 * 通用场景引擎
 * 根据 mode = 'editor' | 'preview' 切换行为
 * 通过 EventBus 与 Vue 层通信
 */
export default class SceneEngine {
  constructor(container, { mode = 'preview', bus }) {
    this.container = container;
    this.mode = mode; // 'editor' | 'preview'
    this.bus = bus; // Vue 层的事件总线

    this.camera;
    this.renderer;
    this.scene;
    this.controls; // OrbitControls (editor) 或 CustomControls (preview)
    this.animationId = 0;
    this.raycaster = new THREE.Raycaster();
    this.ambientLight;
    this.directLight;
    this._cameraMarker;
    this.model;
    this.envMap;
    this.groundObj;
    this.name2TriggerNode = new Map();
    // 音频事件：key -> { sound, source, audioContent }
    // sound: THREE.PositionalAudio；source: 节点对象 / Vector3；
    // autoplay 为 true 时进入预览即开始播放，距离由 PannerNode 自动衰减。
    this.audioEvents = new Map();
    // 待解锁的 autoplay 音频：浏览器冷启动时 AudioContext 处于 suspended，
    // 此时直接 play() 会被静音且 three.js 仍会把 isPlaying 置为 true，
    // 导致后续 unlockAudio 误判「已在播放」而跳过 → 永远不出声。
    // 因此 autoplay 的播放延后到首次用户手势（unlockAudio）再真正执行。
    this._pendingAutoPlays = new Set();
    // 全局 AudioListener：跟随相机，所有 PositionalAudio 共享一个监听器
    this.audioListener = null;
    this.pickType = 0;
    // 当前高亮目标（去重用）：场景点击同步高亮后，store watch 会再次触发 setHighlightNode，
    // 目标相同则跳过重建，避免重复开销
    this._highlightNodeName = '';
    // 高亮节点时保存的 mesh -> 原材质，清除时恢复。
    // 材质替换方案：零新增 draw call、无几何创建，多 mesh 大模型下毫秒级完成，
    // 避免原 overlay 覆盖层方案在点击后阻塞主线程导致高亮延迟。
    this._highlightOriginalMaterials = new Map();
    // 事件列表选中的点事件高亮标记
    this._highlightPointMarker = null;
    // 编辑器音频范围可视化组（编辑音频事件时显示 maxDistance / refDistance 球体）
    this._audioRangeGroup = null;
    // 待编辑事件：用户点击场景后暂存，弹窗编辑期间不入库
    // kind: 'point' | 'node'
    this._pendingEvent = null;
    this._pendingPointMarker = null;
    // 编辑既有事件时的原 key（确认时写回原 key，避免点事件坐标重编码后 key 漂移）
    this._pendingEditKey = null;
    // 更换目标前的最初 key（确认时若 key 已变化，删除旧位置的事件）
    this._previousEventKey = null;
    // 编辑弹窗中「更换节点/更换位置」模式：复用 pickType 3/4 拾取，仅更新目标不重置其他字段
    this._repickingTarget = false;
    // 点标记尺寸缓存（模型包围盒计算一次，模型重载时由 _resetCamera 重新计算）
    this._markerSizeCache = 0;
    // 场景加载令牌：setSceneConfig 每次调用递增，异步加载完成后令牌过期则丢弃结果。
    // 保证并发/重复调用时「最后一次发起的加载」才真正生效，杜绝多模型叠加。
    this._loadToken = 0;
    this._hdrToken = 0;
    // 当前已加载的场景 id（供上层跳过重复加载）
    this.lastSceneId = '';

    this._init();
  }

  // ============= 初始化 =============

  _init() {
    this._initRenderer();
    this._initScene();
    this._initCamera();
    this._initLights();
    this._initEvents();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.setPixelRatio(window.devicePixelRatio);
    const width = this.container.offsetWidth;
    const height = this.container.offsetHeight;
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    const environment = new RoomEnvironment();
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(environment, 0.04).texture;
  }

  _initCamera() {
    const aspect = this.container.offsetWidth / this.container.offsetHeight;
    this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 1000);
  }

  _initLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(this.ambientLight);
    this.directLight = new THREE.DirectionalLight(0xffffff, 2);
    this.scene.add(this.directLight);
  }

  _initEvents() {
    window.addEventListener('resize', this._onResize);
    if (this.mode === 'editor') {
      this.renderer.domElement.addEventListener('mousedown', this._onPointerDown);
      this.renderer.domElement.addEventListener('mouseup', this._onPointerUp);
      this.renderer.domElement.addEventListener('click', this._onSceneClick);
      this.renderer.domElement.addEventListener('touchstart', this._onPointerDown, { passive: true });
      this.renderer.domElement.addEventListener('touchend', this._onPointerUp, { passive: true });
    }
  }

  /**
   * 记录按下时的起点，用于判断是「点击」还是「拖动」
   */
  _onPointerDown = (e) => {
    const x = e.clientX ?? e.touches?.[0]?.clientX;
    const y = e.clientY ?? e.touches?.[0]?.clientY;
    this._pointerStart = { x, y };
  };

  /**
   * 抬起时计算位移，超过阈值则标记为「拖动」，
   * 后续的 click 事件将被忽略，避免拖动后误触发选中。
   */
  _onPointerUp = (e) => {
    if (!this._pointerStart) return;
    const x = e.clientX ?? e.changedTouches?.[0]?.clientX;
    const y = e.clientY ?? e.changedTouches?.[0]?.clientY;
    if (x == null || y == null) return;
    const dx = x - this._pointerStart.x;
    const dy = y - this._pointerStart.y;
    // 5px 内认为是点击；超过则视为拖动
    this._wasDragging = Math.hypot(dx, dy) > 5;
    this._pointerStart = null;
  };

  _onResize = () => {
    if (!this.container) return;
    this.camera.aspect = this.container.offsetWidth / this.container.offsetHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.offsetWidth, this.container.offsetHeight);
    this.renderer.render(this.scene, this.camera);
  };

  // ============= 事件系统 =============

  [triggerEvent](eventName, ...params) {
    // 统一通过 Vue EventBus 与上层通信
    this.bus?.emit(eventName, ...params);
  }

  // ============= 模型加载 =============

  /**
   * 完整重建场景（场景切换时调用）。
   * 流程：清空旧内容 → 加载模型 → 加载 HDR → 应用灯光/色调 → 编辑器标记/预览漫游。
   * 模型 / HDR 的异步加载都以令牌校验收尾：一旦期间发起了更新的 setSceneConfig，
   * 本次结果整体丢弃，从根源上杜绝「多个模型叠加」。
   */
  async setSceneConfig(config) {
    if (!config) return;
    const token = ++this._loadToken;
    this.lastSceneId = config.sceneId;
    this._clearScene();
    this._currentConfig = this._snapshotConfig(config);

    // 模型
    if (config.modelLinkUrl) {
      this[triggerEvent]('onLoadProgress', { type: 'model', stage: 'download', loaded: 0, total: 100 });
      try {
        const ext = config.modelExt || this._extFromUrl(config.modelLinkUrl);
        const model = await loadModel(config.modelLinkUrl, ext, ({ stage, loaded, total }) => {
          this[triggerEvent]('onLoadProgress', { type: 'model', stage, loaded, total });
        });
        // 已被更新的配置取代：丢弃本次结果，不再触碰场景
        if (token !== this._loadToken) {
          this._disposeObject(model);
          return;
        }
        this.model = model;
        this.scene.add(this.model);
        this[triggerEvent]('onModelAdded', this._buildNodeTree(this.model));
        this._resetCamera(this.model);
        if (this.mode === 'editor' && config.currentNodeInEdit) {
          this.setHighlightNode(config.currentNodeInEdit);
        }
      } catch (err) {
        console.error('模型加载失败:', err);
        this[triggerEvent]('onError', err);
        return;
      }
    }

    // HDR（在模型之后加载，便于检测模型自带天穹）
    if (config.hdrPic) {
      await this._loadHDR(config);
    }

    // 灯光 / 色调（同步应用当前配置）
    this.updateToneMapping(config.toneMapping ?? 4);
    this.updateToneMappingExposure(config.toneMappingExposure ?? 1);
    this.updateAmbient(config.ambientColor ?? '#ffffff', config.ambientIntensity ?? 0.3);
    this.updateDirect(config.directColor ?? '#ffffff', config.directIntensity ?? 2);
    this.toggleLight(config.lightOpen ?? 1);

    // 节点显隐：编辑器与预览共用（隐藏的节点在预览中同样不可见）
    if (config.hideNodes) this.setNodesVisible(config.hideNodes);

    // 编辑器：初始视角标记
    if (this.mode === 'editor') {
      if (config.cameraPosition) this.setCameraMarker(config.cameraPosition);
      else this.clearCameraMarker();
      // 渲染所有事件类型的图标（modal→info / senior→more / audio→音乐），点击图标可选中/编辑
      this.refreshEditorEventIcons(config.eventList || {});
    }

    // 预览器：地面、第一人称控制、事件精灵
    if (this.mode === 'preview' && this.model) {
      this._setupPreviewScene(config);
    }

    this[triggerEvent]('onConfigApplied', config);
  }

  /**
   * 增量更新（编辑器拖动滑杆、切换灯光等实时编辑时调用）。
   * 不做模型重载，所有设置幂等。
   */
  updateLive(config) {
    if (!config) return;
    this.updateToneMapping(config.toneMapping ?? 4);
    this.updateToneMappingExposure(config.toneMappingExposure ?? 1);
    this.updateAmbient(config.ambientColor ?? '#ffffff', config.ambientIntensity ?? 0.3);
    this.updateDirect(config.directColor ?? '#ffffff', config.directIntensity ?? 2);
    this.toggleLight(config.lightOpen ?? 1);

    // HDR 变化（上传 / 清除）单独走异步流程，并更新快照供后续 diff
    if (config.hdrPic !== this._currentConfig?.hdrPic) {
      this._currentConfig = this._snapshotConfig(config);
      if (config.hdrPic) this._loadHDR(config);
      else this._clearHDR();
    }
  }

  /**
   * 生成配置快照：嵌套对象需拷贝，避免上层就地修改（如 setCameraPosition）破坏差分判断
   */
  _snapshotConfig(cfg) {
    return {
      ...cfg,
      cameraPosition: cfg.cameraPosition ? { ...cfg.cameraPosition } : cfg.cameraPosition,
      hideNodes: cfg.hideNodes ? [...cfg.hideNodes] : cfg.hideNodes
    };
  }

  /**
   * 从 URL 推断模型格式（旧数据无 modelExt 字段时兜底）
   */
  _extFromUrl(url) {
    try {
      const path = new URL(url, location.origin).pathname;
      return path.split('.').pop()?.toLowerCase() || '';
    } catch {
      return '';
    }
  }

  /**
   * 清空场景内全部动态内容（模型 / 地面 / HDR / 精灵 / 标记 / 高亮 / 待编辑事件）。
   * 只保留 renderer、scene、camera 与常驻灯光。
   */
  _clearScene() {
    // 使正在进行的 HDR 加载失效，避免旧场景的 HDR 应用到新场景
    this._hdrToken++;
    this._clearHighlight();
    this._clearInteractSprites();
    // 音频事件先停掉，避免切场景后旧音频仍在播放
    this._clearAudioEvents();
    this._clearPendingEvent();
    this.clearCameraMarker();

    // 无地面节点时 groundObj 退化为模型本身：先取引用再统一置空，避免同一对象被重复 dispose
    const model = this.model;
    const ground = this.groundObj;
    this.model = null;
    this.groundObj = null;
    if (model) {
      this.scene.remove(model);
      this._disposeObject(model);
    }
    if (ground && ground !== model) {
      this.scene.remove(ground);
      this._disposeObject(ground);
    }
    this._clearHDR();

    // 预览器的第一人称控制器随场景重建；编辑器 OrbitControls 保留复用
    if (this.mode === 'preview' && this.controls) {
      this.controls.removeEvents?.();
      this.controls = null;
    }
  }

  /**
   * 递归释放几何 / 材质 / 纹理（含材质数组），供模型卸载时调用。
   */
  _disposeObject(object) {
    if (!object) return;
    // 共享缓存模型（编辑器/预览复用）：仅从场景摘除，不释放几何/材质/纹理，
    // 否则复用同一实例时资源被销毁会导致后续场景渲染异常。
    if (object.userData?.__cachedModel) return;
    object.traverse((child) => {
      if (!child.isMesh) return;
      child.geometry?.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((mat) => {
        if (!mat) return;
        ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap', 'bumpMap', 'displacementMap'].forEach(
          (key) => mat[key]?.dispose?.()
        );
        mat.dispose?.();
      });
    });
  }

  async _loadHDR(config) {
    // 独立令牌：上传 HDR 后立刻切换场景时，旧请求结果作废
    const hdrToken = ++this._hdrToken;
    try {
      const texture = await loadHDR(config.hdrPic, ({ loaded, total }) => {
        this[triggerEvent]('onLoadProgress', { type: 'hdr', loaded, total });
      });
      if (hdrToken !== this._hdrToken) {
        texture.dispose();
        return;
      }
      texture.mapping = THREE.EquirectangularReflectionMapping;
      texture.encoding = THREE.sRGBEncoding;
      texture.generateMipmaps = false;
      this.envMap = texture;
      // 环境反射 (PBR) 始终用 HDR，但场景背景：若模型自带天穹节点（BackSide Mesh），
      // 则跳过 HDR 背景，避免双层天穹造成渲染异常
      this.scene.environment = texture;
      if (!this._hasSkydome()) {
        this.scene.background = texture;
      } else {
        console.info('[SceneEngine] 模型自带天穹节点，跳过 HDR 背景');
      }
    } catch (err) {
      console.error('HDR 加载失败:', err);
    }
  }

  /**
   * 检测当前模型是否自带天穹节点。
   * 判定规则：存在 material.side === BackSide 的 Mesh（常见 Sky Sphere 写法）。
   */
  _hasSkydome() {
    if (!this.model) return false;
    let found = false;
    this.model.traverse((obj) => {
      if (found) return;
      if (obj.isMesh && obj.material && obj.material.side === THREE.BackSide) {
        found = true;
      }
    });
    return found;
  }

  /**
   * 清除 HDR 背景与环境贴图，背景回退为 null（依赖 scene.background 默认色）。
   * 场景 background 设为 null + clearColor 即可。
   */
  _clearHDR() {
    if (this.envMap) {
      this.envMap.dispose?.();
      this.envMap = null;
    }
    this.scene.background = null;
    this.scene.environment = null;
  }

  _buildNodeTree(root) {
    // 只把「有名字的节点」暴露给上层。
    // 命名规则：保留层级的父子关系（按原模型树），未命名的中间节点透传。
    const result = [];
    const walk = (obj) => {
      const node = {
        name: obj.name,
        uuid: obj.uuid,
        children: []
      };
      obj.children.forEach((child) => {
        // 如果子节点有名字，作为独立节点；否则下钻
        if (child.name) {
          node.children.push(walk(child));
        } else {
          child.children.forEach((grand) => node.children.push(walk(grand)));
        }
      });
      return node;
    };

    // 把根节点的直接子节点展开（忽略无名的根 group）
    root.children.forEach((child) => {
      if (child.name) {
        result.push(walk(child));
      } else {
        child.children.forEach((grand) => {
          if (grand.name) result.push(walk(grand));
          else grand.traverse((g) => g.name && result.push(walk(g)));
        });
      }
    });
    return result;
  }

  /**
   * 返回模型包围盒对角线尺寸（世界单位），用于按模型尺度动态调整音频覆盖范围上限。
   * 每次实时用已更新的世界矩阵重新计算，避免用陈旧/未同步的包围盒尺寸。
   */
  getModelSize() {
    if (this.model) {
      try {
        this.model.updateWorldMatrix(true, true);
        const box = new THREE.Box3().setFromObject(this.model);
        const size = box.getSize(new THREE.Vector3()).length();
        if (size > 0) {
          this._modelBoxSize = size;
          if (this._modelSizeLog !== size) {
            this._modelSizeLog = size;
            console.log('[SceneEngine] 模型包围盒对角线尺寸 =', size.toFixed(2), '世界单位');
          }
          return size;
        }
      } catch (_) {
        /* ignore */
      }
    }
    return this._modelBoxSize || 0;
  }

  _resetCamera(model) {
    InteractSprite.setCamera(this.camera);
    const objBox = new THREE.Box3().setFromObject(model);
    const objBoxCenter = objBox.getCenter(new THREE.Vector3());
    const objSize = objBox.getSize(new THREE.Vector3());
    const boxSize = objSize.length();
    // 缓存模型包围盒尺寸：点标记 / 摄像头 / 初始视角高度都按模型尺度缩放
    this._modelBoxSize = boxSize;
    // 缓存点标记尺寸（随模型尺度缩放），模型重载时重新计算
    this._markerSizeCache = Math.max(objSize.x, objSize.z) * 0.015 || 1.2;

    const halfSizeToFitOnScreen = boxSize * 0.4;
    const halfFovY = MathUtils.degToRad(this.camera.fov * 0.5);
    const distance = halfSizeToFitOnScreen / Math.tan(halfFovY);
    const direction = new THREE.Vector3()
      .subVectors(this.camera.position, objBoxCenter)
      .multiply(new THREE.Vector3(1, 0, 1))
      .normalize();
    this.camera.position.copy(direction.multiplyScalar(distance).add(objBoxCenter));

    this.camera.near = boxSize / 100;
    this.camera.far = boxSize * 100;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(objBoxCenter.x, objBoxCenter.y, objBoxCenter.z);

    if (this.controls && this.controls.target) {
      this.controls.maxDistance = boxSize * 10;
      this.controls.target.copy(objBoxCenter);
      this.controls.update?.();
    }

    // 编辑器：初始化 OrbitControls
    if (this.mode === 'editor' && !this.controls) {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.maxDistance = boxSize * 10;
      this.controls.target.copy(objBoxCenter);
      this.controls.update();
    }
  }

  // ============= 预览器场景设置 =============

  _setupPreviewScene(config) {
    if (!this.model) return;

    // 清理之前的事件精灵
    this._clearInteractSprites();

    const { groundNode, cameraPosition } = config;

    // 漫游表面：优先使用用户指定的地面节点；历史/示例数据无地面节点时退化为模型整体，
    // 在模型真实表面上拾取移动，而不是凭空生成的占位平面（占位平面与真实地面对不齐，已被移除）
    this.groundObj = groundNode
      ? this.scene.getObjectByName(groundNode)
      : this.model;

    const groundBox = new THREE.Box3().setFromObject(this.groundObj);

    // 虚拟地面 = 模型最低点：无地面节点 / 脚下无实体时兜底，保证漫游永远有行走参考
    const modelBox = new THREE.Box3().setFromObject(this.model);
    const floorY = modelBox.min.y;
    // 漫游模式：ground=地面贴地（默认），fly=自由飞行（适合无底面/抽象/悬浮模型）
    const roamMode = config.roamMode === 'fly' ? 'fly' : 'ground';

    const farDistance = Math.pow(groundBox.max.z ** 2 + groundBox.max.x ** 2, 0.5);
    // 第一人称：近裁剪面必须远小于人眼高度，否则脚下近处地面被裁剪，
    // 屏幕最下方会露出天空（地面被截断在画面中段）
    this.camera.near = Math.max(this.getEyeHeight() * 0.1, 0.05);
    this.camera.far = farDistance + 1000;

    if (cameraPosition) {
      this.camera.position.set(
        cameraPosition.x,
        cameraPosition.y,
        cameraPosition.z
      );
    } else if (roamMode === 'fly') {
      // 自由飞行默认相机：从模型中心略上方、水平往外拉开一点看过去，俯瞰/环绕模型更自然
      const box = new THREE.Box3().setFromObject(this.model);
      const c = box.getCenter(new THREE.Vector3());
      const s = box.getSize(new THREE.Vector3());
      const radius = Math.max(s.x, s.y, s.z) * 0.8;
      this.camera.position.set(c.x, c.y + s.y * 0.25, c.z + radius);
    } else {
      // 默认相机：模型最低点 + 人眼高度，水平看向模型中心（第一人称视角）
      const modelBox = new THREE.Box3().setFromObject(this.model);
      this.camera.position.set(
        modelBox.getCenter(new THREE.Vector3()).x,
        modelBox.min.y + this.getEyeHeight(),
        modelBox.getCenter(new THREE.Vector3()).z
      );
    }
    // 看向：地面漫游水平看向模型中心（地面在脚下）；飞行直接看向模型中心
    if (this.model) {
      const center = new THREE.Box3().setFromObject(this.model).getCenter(new THREE.Vector3());
      if (roamMode === 'fly') {
        this.camera.lookAt(center);
      } else {
        this.camera.lookAt(center.x, this.camera.position.y, center.z);
      }
    }
    this.camera.updateProjectionMatrix();

    InteractSprite.setCamera(this.camera);

    // 首次进入 preview 时挂上 AudioListener 给音频事件使用，重复进入复用同一个 listener。
    this._setupAudioListener();

    // 初始化或更新控制器
    if (this.controls) {
      this.controls.removeEvents?.();
    }
    this.controls = new CustomControls(
      this.camera,
      this.renderer,
      this.scene,
      this.groundObj,
      () => InteractSprite.updateStick(),
      { floorY, flyMode: roamMode === 'fly' }
    );
    this.controls.setEyeHeight(this.getEyeHeight());
    // 摇杆移动速度按模型尺寸缩放（用 sqrt 亚线性，避免超大模型移动过快），保证手感一致
    this.controls.setMoveSpeed(Math.max(Math.sqrt(this.getModelSize()) * 1.0, 0.8));

    // 注册事件精灵
    this._registerEvents(config.eventList || {});
    InteractSprite.updateStick();

    // 启动动画循环（如果还没启动）
    if (!this.animationId) this._animate();
  }

  /**
   * 重置视角到初始视角（保存的 cameraPosition；无则用模式默认相机）。
   * 发布页 / 预览页右上角「重置视角」按钮调用，避免点击地面后飞远无法找回。
   */
  resetView() {
    if (!this.model) return;
    const config = this._currentConfig || {};
    const roamMode = config.roamMode === 'fly' ? 'fly' : 'ground';
    const cameraPosition = config.cameraPosition;

    if (cameraPosition) {
      this.camera.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
    } else {
      const box = new THREE.Box3().setFromObject(this.model);
      const c = box.getCenter(new THREE.Vector3());
      const s = box.getSize(new THREE.Vector3());
      if (roamMode === 'fly') {
        this.camera.position.set(c.x, c.y + s.y * 0.25, c.z + Math.max(s.x, s.y, s.z) * 0.8);
      } else {
        this.camera.position.set(c.x, box.min.y + this.getEyeHeight(), c.z);
      }
    }

    // 看向模型中心：地面漫游水平看，飞行直接看中心
    const center = new THREE.Box3().setFromObject(this.model).getCenter(new THREE.Vector3());
    if (roamMode === 'fly') {
      this.camera.lookAt(center);
    } else {
      this.camera.lookAt(center.x, this.camera.position.y, center.z);
    }
    this.camera.updateProjectionMatrix();
    InteractSprite.setCamera(this.camera);

    // 终止残留移动补间，避免重置后被拉到别处；并刷新精灵吸附方向
    if (this.controls) {
      if (this.controls.moveTween) {
        this.controls.moveTween.stop();
        this.controls.moveTween = null;
      }
      this.controls.onMove?.();
    }
    InteractSprite.updateStick();
  }

  _clearInteractSprites() {
    for (const sprite of this.name2TriggerNode.values()) {
      this.scene.remove(sprite);
    }
    this.name2TriggerNode.clear();
    InteractSprite.clear();
  }

  /**
   * 释放并停止所有音频事件。
   * 切换场景 / 卸载时调用，确保不再播放且 AudioContext 不积累资源。
   */
  _clearAudioEvents() {
    this.audioEvents.forEach(({ sound, host }) => {
      try {
        sound.stop?.();
      } catch (_) {
        /* ignore */
      }
      // 停止后再解绑音频源（防止 AudioBuffer 复用导致下次无法重新 setBuffer）
      try {
        sound.disconnect?.();
      } catch (_) {
        /* ignore */
      }
      // 从宿主（节点 / 场景占位对象）上摘除 sound
      if (host && host.remove) {
        host.remove(sound);
      } else if (sound.parent) {
        sound.parent.remove(sound);
      }
      // 点事件用到的占位对象一并移除，避免场景重建时堆积
      if (host && host.isAudioPlaceholder) {
        this.scene.remove(host);
      }
    });
    this.audioEvents.clear();
    this._pendingAutoPlays.clear();
  }

  /**
   * AudioListener 仅在 preview 模式需要：跟随相机，所有 PositionalAudio 共享一个监听器。
   * 编辑器不需要（顺便保存：避免每次刷新引擎都弹出「权限」提示影响编辑体验）。
   * 必须在 setSceneConfig 拿到 camera 之后调用，且只能创建一次（重复 add 会抛错）。
   */
  _setupAudioListener() {
    if (this.mode !== 'preview') return;
    if (this.audioListener) return;
    if (!this.camera) return;
    try {
      const AudioListenerCtor = THREE.AudioListener;
      if (!AudioListenerCtor) return; // 极少数三方构建无该类，兜底
      this.audioListener = new AudioListenerCtor();
      this.camera.add(this.audioListener);
    } catch (e) {
      console.warn('[SceneEngine] AudioListener 初始化失败', e);
    }
  }

  /**
   * 注册 type=4 音频事件（仅 preview）：
   * - 创建 PositionalAudio，设置 refDistance / maxDistance / rolloffFactor / volume / loop
   * - 节点事件：把 sound 加到节点对象（跟随节点位置）
   * - 点事件：把 sound 加到 scene，固定世界坐标
   * - autoplay=true 时自动播放（必须等音频 buffer 加载完成后再 play，否则部分浏览器 noop）
   * - autoplay=false 时不自动播放，但生成可由 UI 触发的播放函数挂在 userData.startPlay
   */
  _registerAudioEvent(key, eventData) {
    if (this.mode !== 'preview') return;
    const audioContent = eventData.audioContent;
    if (!audioContent?.url || !this.audioListener) return;

    const AudioCtor = THREE.PositionalAudio;
    const AudioLoaderCtor = THREE.AudioLoader;
    if (!AudioCtor || !AudioLoaderCtor) {
      console.warn('[SceneEngine] 当前 THREE 版本未包含 PositionalAudio / AudioLoader');
      return;
    }

    const isPointHotspot = key.startsWith('point_');
    let host = null;
    if (isPointHotspot) {
      const p = this._parsePointKey(key);
      if (!p) return;
      // 点事件：用一个占位 Object 承载位置，避免点事件没有可挂的 Object3D
      const placeholder = new THREE.Object3D();
      placeholder.isAudioPlaceholder = true;
      placeholder.position.set(p.x, p.y, p.z);
      this.scene.add(placeholder);
      host = placeholder;
    } else {
      const obj = this.scene.getObjectByName(eventData.target || key);
      if (!obj) return;
      host = obj;
    }

    const sound = new AudioCtor(this.audioListener);
    // 配置空间参数：three.js PositionalAudio 直接代理到 PannerNode
    sound.setRefDistance(audioContent.refDistance ?? 1);
    sound.setMaxDistance(audioContent.maxDistance ?? 30);
    sound.setRolloffFactor(audioContent.rolloffFactor ?? 1);
    sound.setVolume(audioContent.volume ?? 1);
    sound.setLoop(!!audioContent.loop);

    host.add(sound);
    this.audioEvents.set(key, { sound, host });

    const loader = new AudioLoaderCtor();
    loader.load(
      audioContent.url,
      (buffer) => {
        sound.setBuffer(buffer);
        if (audioContent.autoplay !== false) {
          // autoplay 策略：冷启动时 AudioContext 处于 suspended，直接 play()
          // 会被浏览器静音，且 three.js 仍会把 isPlaying 置为 true（见 Audio.play），
          // 导致之后 unlockAudio 判断「已在播放」而跳过重试。
          // 因此这里只登记为「待解锁播放」，真正的 play 交给首次用户手势后的 unlockAudio。
          this._pendingAutoPlays.add(sound);
        }
      },
      undefined,
      (err) => {
        console.warn('[SceneEngine] 音频加载失败', audioContent.url, err);
      }
    );
  }

  /**
   * 尝试播放 PositionalAudio：
   * - 若 AudioContext 处于 suspended（自动播放策略），先尝试 resume()，
   *   浏览器只允许在用户手势下将其恢复为 running；非手势下 resume 会返回 rejected Promise，被吞掉。
   * - 播放的 Promise 拒绝（仍被策略限制）同样吞掉，等待下一次手势重试。
   */
  _tryPlayPositional(sound) {
    if (!sound) return;
    const ctx = sound.context;
    if (ctx && ctx.state === 'suspended') {
      try {
        const r = ctx.resume();
        if (r && typeof r.then === 'function') r.catch(() => {});
      } catch (_) {
        /* ignore */
      }
    }
    try {
      const p = sound.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {
      /* ignore */
    }
  }

  /**
   * 由页面交互（用户点击 / 移动）解锁音频：
   * 先恢复 AudioContext，再播放所有「待解锁的 autoplay 音频」。
   * 仅在 preview 模式生效；编辑器内不会主动播音频。
   */
  unlockAudio() {
    if (this.mode !== 'preview') return;
    // 先恢复 AudioContext：浏览器只允许在用户手势下进入 running 状态
    if (this.audioListener && this.audioListener.context) {
      const ctx = this.audioListener.context;
      if (ctx.state === 'suspended') {
        try {
          const r = ctx.resume();
          if (r && typeof r.then === 'function') r.catch(() => {});
        } catch (_) {
          /* ignore */
        }
      }
    }
    // 播放所有待解锁的 autoplay 音频（buffer 未加载完的保留在集合中，下次手势重试）
    this._pendingAutoPlays.forEach((sound) => {
      if (!sound || !sound.buffer) return;
      this._pendingAutoPlays.delete(sound);
      this._tryPlayPositional(sound);
    });
  }

  /**
   * 在指定 key 处播放音频（autoplay=false 时的手动入口，未来 UI 可调用）。
   */
  playAudioEvent(key) {
    const entry = this.audioEvents.get(key);
    if (!entry) return;
    this._tryPlayPositional(entry.sound);
  }

  /**
   * 停止指定音频事件
   */
  stopAudioEvent(key) {
    const entry = this.audioEvents.get(key);
    if (!entry) return;
    try {
      entry.sound.stop?.();
    } catch (_) {
      /* ignore */
    }
  }

  _registerEvents(eventList) {
    Object.keys(eventList).forEach((name) => {
      const eventData = eventList[name];
      if (!name) return;

      const isPointHotspot = name.startsWith('point_');
      let object = null;
      let point = null;

      if (isPointHotspot) {
        const p = this._parsePointKey(name);
        if (!p) return;
        point = new THREE.Vector3(p.x, p.y, p.z);
      } else {
        object = this.scene.getObjectByName(name);
      }

      const isModal = !!eventData.modalContent?.title || !!eventData.modalContent?.text;
      const isJump = !!eventData.jumpContent?.toSceneId;
      const isSenior =
        (eventData.seniorContent?.questionList?.length > 0) ||
        !!eventData.seniorContent?.audioUrl;
      // type===4 为新加入的「3D 音频」事件；带 url 才视为有效
      const isAudio = eventData.type === 4 && !!eventData.audioContent?.url;

      if (isModal) {
        // 相对路径：主应用以 / 为根；发布包内随 ./static/ 分发，任意子路径可部署
        const sprite = InteractSprite.create('./static/info.png', { ...eventData });
        this.name2TriggerNode.set(name, sprite);
        this.scene.add(sprite);
        InteractSprite.stickToObject(sprite, isPointHotspot ? point : object);
      }

      if (isSenior && eventData.seniorContent.questionList?.length) {
        const sprite = InteractSprite.create('./static/more.png', { ...eventData });
        this.name2TriggerNode.set(name, sprite);
        this.scene.add(sprite);
        InteractSprite.stickToObject(sprite, isPointHotspot ? point : object);
      }

      if (isJump) {
        // 跳转事件：preview 也显示跳转箭头图标，提示可点击跳转（对象本身仍可被点击触发）
        const sprite = this._createJumpIcon({ ...eventData, nodeName: name });
        this.name2TriggerNode.set(name, sprite);
        this.scene.add(sprite);
        InteractSprite.stickToObject(sprite, point || object);
      }

      // 3D 音频：preview 模式创建 PositionalAudio 跟随相机播放；编辑器模式无操作
      if (isAudio) {
        this._registerAudioEvent(name, eventData);
        // 预览：音频事件也显示音乐图标（autoplay=false 时可点击节点触发播放）
        const sprite = this._createMusicIcon({ ...eventData, nodeName: name });
        this.name2TriggerNode.set(name, sprite);
        this.scene.add(sprite);
        InteractSprite.stickToObject(sprite, point || object);
      }

      if (object) {
        object.userData = { ...eventData, nodeName: name };
      }
    });
  }

  // ============= 编辑器交互 =============

  setPickType(type) {
    // type: 0 选择节点 / 2 拾取初始视角 / 3 添加点事件 / 4 添加节点事件
    this.pickType = type;
    if (type === 0) this._repickingTarget = false;
  }

  /**
   * 编辑弹窗中更换事件目标：复用点/节点拾取模式，只更新 pendingEvent.target
   * kind: 'point' | 'node'
   */
  rePickTarget(kind) {
    this._repickingTarget = true;
    this.pickType = kind === 'point' ? 3 : 4;
  }

  // ============= 待编辑事件 =============

  /**
   * 进入添加事件模式：用户在 3D 场景中点击后产生 pendingEvent，弹窗编辑期间不入库
   * kind: 'point' | 'node'
   */
  enterAddEventMode(kind) {
    this._clearPendingEvent();
    this.pickType = kind === 'point' ? 3 : 4;
  }

  /**
   * 打包待编辑事件供弹窗使用，附带 key 元数据供上层判断目标冲突
   */
  _pendingEventPayload() {
    return {
      ...this._pendingEvent,
      _editKey: this._pendingEditKey,
      _previousKey: this._previousEventKey
    };
  }

  /**
   * 创建默认的 audioContent，初始参数对应「房间大小声源」，
   * 进入弹窗后作者调整 maxDistance / rolloffFactor 等参数。
   * 这些值与 three.js PositionalAudio 的 API 保持一致：
   * refDistance 默认 1（距离 1 米时原音量），maxDistance 沿用 Web Audio 经验值。
   */
  _createDefaultAudioContent() {
    // 默认最大半径 = 模型对角线尺寸的 20%（至少 10m），使新音频事件默认覆盖范围贴合模型尺度
    const modelSize = this.getModelSize() || 0;
    const defaultMax = Math.max(10, Math.round(modelSize * 0.2));
    return {
      url: '',
      name: '',
      // Web Audio 空间参数（标准 PannerNode 接口字段名）
      refDistance: 1, // 参考距离：在此距离内不衰减
      maxDistance: defaultMax, // 最大半径：超出此距离无声（默认模型对角线 20%）
      rolloffFactor: 1, // 衰减系数：越大衰减越快
      volume: 1,
      loop: true,
      autoplay: true
    };
  }

  /**
   * 编辑既有事件：读取 eventList 数据装载到 pendingEvent，弹窗打开即有内容
   * key 为事件键（节点名或 point_x_y_z）
   */
  loadEventForEdit(key, fallbackEvent) {
    // 优先用 store 传入的最新事件数据（fallbackEvent），它始终是权威来源；
    // 仅当外部未传时才回退到引擎快照，避免快照落后导致正文等字段缺失。
    const event = fallbackEvent || this._currentConfig?.eventList?.[key];
    if (!event) return;
    const isPoint = key.startsWith('point_');
    this._pendingEvent = {
      ...event,
      // 兼容旧数据：事件可能缺少 kind/target，按 key 推断
      kind: event.kind || (isPoint ? 'point' : 'node'),
      target: event.target || (isPoint ? this._parsePointKey(key) : key),
      // 兼容：旧事件没有 audioContent 时补默认值（保持弹窗各 tab 字段可读）
      audioContent: { ...this._createDefaultAudioContent(), ...(event.audioContent || {}) }
    };
    // 编辑既有事件时，确认仍写回原 key（点事件坐标在编辑中不可变）
    this._pendingEditKey = key;
    // 记录最初 key：更换目标后确认时删除旧位置的事件
    this._previousEventKey = key;
    this._syncAudioRange(this._pendingEvent);
    this.bus?.emit('add-event-picked', this._pendingEventPayload());
  }

  /**
   * 用户在弹窗中编辑 pendingEvent 的字段
   */
  updatePendingEvent(patch) {
    if (!this._pendingEvent) return;
    // 注意：不能先 Object.assign 再合并嵌套对象 —— patch 里只带部分字段的
    // modalContent（如 { title }）会先整体覆盖原对象，导致 text/title 等其余字段丢失。
    // 因此先合并到新对象：嵌套对象各自按「原值 + patch」合并，顶层字段由 patch 覆盖。
    const merged = {
      ...this._pendingEvent,
      ...patch,
      modalContent: patch.modalContent
        ? { ...this._pendingEvent.modalContent, ...patch.modalContent }
        : this._pendingEvent.modalContent,
      jumpContent: patch.jumpContent
        ? { ...this._pendingEvent.jumpContent, ...patch.jumpContent }
        : this._pendingEvent.jumpContent,
      seniorContent: patch.seniorContent
        ? { ...this._pendingEvent.seniorContent, ...patch.seniorContent }
        : this._pendingEvent.seniorContent,
      // audioContent 弹窗中以增量方式更新（更新 url / 各参数），走同样的浅合并逻辑
      audioContent: patch.audioContent
        ? { ...this._pendingEvent.audioContent, ...patch.audioContent }
        : this._pendingEvent.audioContent
    };
    // questionList 单独处理：写入 seniorContent.questionList，避免落在顶层产生脏字段
    if (patch.questionList) {
      merged.seniorContent = {
        ...this._pendingEvent.seniorContent,
        questionList: [...patch.questionList]
      };
    }
    this._pendingEvent = merged;
    // 编辑音频事件时实时同步 3D 覆盖范围可视化
    this._syncAudioRange(merged);
  }

  // ============= 音频范围可视化（编辑器） =============

  /**
   * 根据待编辑事件在 3D 场景中显示音频覆盖范围，让作者直观看到
   * 半径数值在模型场景里到底覆盖多大区域：
   * - 红色线框球 = maxDistance 最大距离（超出则无声）
   * - 绿色半透明球 = refDistance 参考距离（此范围内保持原始音量）
   * 拖动滑杆时实时缩放。仅编辑器模式生效。
   */
  _syncAudioRange(event) {
    if (this.mode !== 'editor') return;
    if (!event || event.type !== 4) {
      this._hideAudioRange();
      return;
    }
    const pos = this._audioRangeTargetPos(event);
    if (!pos) {
      this._hideAudioRange();
      return;
    }
    if (!this._audioRangeGroup) {
      this._audioRangeGroup = new THREE.Group();
      this._audioRangeGroup.name = '__audioRangeGroup';
      this.scene.add(this._audioRangeGroup);
    }
    this._audioRangeGroup.position.copy(pos);
    this._applyAudioRange(event.audioContent || {});
  }

  /**
   * 音频声源所在世界坐标：点事件用其坐标；节点事件用节点原点（与 PositionalAudio 挂载位置一致）。
   */
  _audioRangeTargetPos(event) {
    if (event.kind === 'point') {
      const p = event.target || {};
      if (p.x == null) return null;
      return new THREE.Vector3(p.x, p.y, p.z);
    }
    const obj = this.scene.getObjectByName(event.target);
    if (!obj) return null;
    const wp = new THREE.Vector3();
    obj.getWorldPosition(wp);
    return wp;
  }

  /**
   * 按当前 audioContent 重建地面范围可视化（每次参数变化调用）。
   * 用「地面圆盘 + 圆环」而非立体球：立体球中心在节点原点、常被埋入模型/地面，
   * 且透视下不易读懂；地面圆盘能直观表达“覆盖了多大一块区域”。
   */
  _applyAudioRange(audioContent) {
    const group = this._audioRangeGroup;
    if (!group) return;
    const maxR = Math.max(audioContent.maxDistance ?? 30, 0.01);
    const refR = Math.max(audioContent.refDistance ?? 1, 0.01);
    const lift = 0.05; // 抬离地面，避免与模型地面 z-fighting

    // 清空旧内容（先释放几何/材质，避免叠加泄漏）
    while (group.children.length) {
      const child = group.children[0];
      if (child.isSprite) {
        child.material?.map?.dispose?.();
        child.material?.dispose?.();
      } else {
        this._disposeObject(child);
      }
      group.remove(child);
    }

    // 最大范围：红色半透明填充圆盘（地面投影，= 可听到的区域）
    // depthTest:false 确保在俯瞰/被模型遮挡时也能看到覆盖范围
    const discMat = new THREE.MeshBasicMaterial({
      color: 0xff3b5c,
      transparent: true,
      opacity: 0.32,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 56), discMat);
    disc.scale.setScalar(maxR);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = lift;
    disc.renderOrder = 5;
    group.add(disc);

    // 最大范围边界：红色实心细圆环
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff3b5c,
      transparent: true,
      opacity: 1,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 72), ringMat);
    ring.scale.setScalar(maxR);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = lift + 0.02;
    ring.renderOrder = 6;
    group.add(ring);

    // 参考距离：满音量区（圈内不衰减）。淡绿半透明填充 + 细绿环边界，小半径时也能看清
    if (refR < maxR) {
      const refFillMat = new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.14,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const refFill = new THREE.Mesh(new THREE.CircleGeometry(1, 48), refFillMat);
      refFill.scale.setScalar(refR);
      refFill.rotation.x = -Math.PI / 2;
      refFill.position.y = lift + 0.03;
      refFill.renderOrder = 6;
      group.add(refFill);

      const refMat = new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 1,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      // 线的粗细按“最大半径”的比例取，随场景缩放且不随小参考半径消失，保证始终和红圈等宽、清晰可见
      const t = Math.max(maxR * 0.06, 0.1);
      const inner = Math.max(0, refR - t / 2);
      const outer = refR + t / 2;
      const refRing = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 56), refMat);
      refRing.rotation.x = -Math.PI / 2;
      refRing.position.y = lift + 0.04;
      refRing.renderOrder = 7;
      group.add(refRing);
    }

    // 声源位置：绿色小圆点（参考距离中心 / 满音量原点）
    const srcMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      depthTest: false,
      depthWrite: false
    });
    const src = new THREE.Mesh(new THREE.CircleGeometry(1, 24), srcMat);
    src.scale.setScalar(Math.min(refR, maxR) * 0.08 + 0.05);
    src.rotation.x = -Math.PI / 2;
    src.position.y = lift + 0.05;
    src.renderOrder = 8;
    group.add(src);
  }

  /**
   * 生成场景内文字标签（Canvas 纹理 Sprite，始终绘制在最上层便于阅读）。
   */
  _createAudioLabel(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 128);
    ctx.font = 'bold 58px "PingFang SC", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(0,0,0,0.72)';
    ctx.strokeText(text, 256, 64);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 256, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
    );
    sprite.name = '__audioRangeLabel';
    return sprite;
  }

  _fmtNum(n) {
    if (n == null || Number.isNaN(n)) return '0';
    return Number(n).toFixed(n < 10 ? 1 : 0);
  }

  /**
   * 移除音频范围可视化。
   */
  _hideAudioRange() {
    if (this._audioRangeGroup) {
      // 逐个释放子对象（含文字 Sprite 的纹理/材质），避免隐藏后残留 GPU 资源
      while (this._audioRangeGroup.children.length) {
        const child = this._audioRangeGroup.children[0];
        if (child.isSprite) {
          child.material?.map?.dispose?.();
          child.material?.dispose?.();
        } else {
          this._disposeObject(child);
        }
        this._audioRangeGroup.remove(child);
      }
      this.scene.remove(this._audioRangeGroup);
      this._audioRangeGroup = null;
    }
  }

  // ============= 音乐图标（场景中表示音频事件） =============

  /**
   * 创建音乐图标 Sprite：用 Canvas 绘制音符（免静态资源，编辑/预览通用）。
   * userData 中保留事件数据与 key，供点击拾取后定位事件。
   */
  _createMusicIcon(userData) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    // 圆形底
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,20,20,0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.stroke();
    // 音符头
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(size * 0.36, size * 0.68, size * 0.09, size * 0.062, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // 杆
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(size * 0.43, size * 0.66);
    ctx.lineTo(size * 0.43, size * 0.30);
    ctx.stroke();
    // 尾旗
    ctx.beginPath();
    ctx.moveTo(size * 0.43, size * 0.30);
    ctx.quadraticCurveTo(size * 0.62, size * 0.36, size * 0.56, size * 0.50);
    ctx.lineTo(size * 0.43, size * 0.44);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = 999;
    sprite.userData = userData;
    return sprite;
  }

  /**
   * 创建跳转事件图标 Sprite：Canvas 绘制导航箭头（深蓝圆底，区别于音频音符）。
   */
  _createJumpIcon(userData) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    // 圆形底
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30, 60, 140, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.stroke();
    // 导航箭头（指向右上，表示跳转/导航）
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(size * 0.28, size * 0.70);
    ctx.lineTo(size * 0.66, size * 0.32);
    ctx.stroke();
    // 箭头填充三角
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(size * 0.80, size * 0.20);
    ctx.lineTo(size * 0.60, size * 0.22);
    ctx.lineTo(size * 0.71, size * 0.34);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = 999;
    sprite.userData = userData;
    return sprite;
  }

  /**
   * 创建初始视角标记图标 Sprite：Canvas 绘制「取景器/相机」icon（青色底，区别于音频音符/跳转箭头）。
   * 通过 InteractSprite 保持恒定可读大小，大场景中也清晰可见。
   */
  _createCameraIcon(userData) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    // 圆形底
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 150, 136, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.stroke();
    // 取景器十字（瞄准/视角中心）
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, size * 0.10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.30);
    ctx.lineTo(size * 0.5, size * 0.70);
    ctx.moveTo(size * 0.30, size * 0.5);
    ctx.lineTo(size * 0.70, size * 0.5);
    ctx.stroke();
    // 四个角标记（取景框四角）
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    const c = size * 0.28;
    const m = size * 0.22;
    ctx.moveTo(c, m + 14); ctx.lineTo(c, m); ctx.lineTo(c + 14, m);
    ctx.moveTo(size - c, m + 14); ctx.lineTo(size - c, m); ctx.lineTo(size - c - 14, m);
    ctx.moveTo(c, size - m - 14); ctx.lineTo(c, size - m); ctx.lineTo(c + 14, size - m);
    ctx.moveTo(size - c, size - m - 14); ctx.lineTo(size - c, size - m); ctx.lineTo(size - c - 14, size - m);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = 999;
    sprite.userData = userData;
    return sprite;
  }

  /**
   * 根据事件类型创建编辑器用的图标 Sprite：
   * - 音频(type 4)→音乐图标；问答→more.png；弹窗/文本→info.png；跳转→跳转箭头图标
   */
  _createEditorEventIcon(eventData, name) {
    const isModal = !!eventData.modalContent?.title || !!eventData.modalContent?.text;
    const isSenior =
      (eventData.seniorContent?.questionList?.length > 0) ||
      !!eventData.seniorContent?.audioUrl;
    const isAudio = eventData.type === 4 && !!eventData.audioContent?.url;
    const isJump = !!eventData.jumpContent?.toSceneId;
    if (isAudio) {
      return this._createMusicIcon({ ...eventData, nodeName: name, _audioKey: name });
    }
    if (isJump) {
      return this._createJumpIcon({ ...eventData, nodeName: name });
    }
    if (isSenior) {
      return InteractSprite.create('./static/more.png', { ...eventData, nodeName: name });
    }
    if (isModal) {
      return InteractSprite.create('./static/info.png', { ...eventData, nodeName: name });
    }
    return null;
  }

  /**
   * 编辑器：根据当前 eventList 渲染所有事件的类型图标（modal/senior/audio 各对应不同图标）。
   */
  refreshEditorEventIcons(eventList = {}) {
    if (this.mode !== 'editor') return;
    this._clearEditorEventIcons();
    Object.keys(eventList).forEach((key) => {
      const ev = eventList[key];
      if (!ev) return;
      const sprite = this._createEditorEventIcon(ev, key);
      if (!sprite) return;
      let point = null;
      let object = null;
      if (key.startsWith('point_')) {
        const p = this._parsePointKey(key);
        if (!p) return;
        point = new THREE.Vector3(p.x, p.y, p.z);
      } else {
        object = this.scene.getObjectByName(key);
      }
      this.name2TriggerNode.set(key, sprite);
      this.scene.add(sprite);
      InteractSprite.stickToObject(sprite, point || object);
    });
    InteractSprite.updateStick();
  }

  /**
   * 清除编辑器里的事件图标（仅 editor 模式调用）。
   */
  _clearEditorEventIcons() {
    this.name2TriggerNode.forEach((sprite) => {
      if (sprite.isSprite) this.scene.remove(sprite);
    });
    this.name2TriggerNode.clear();
  }

  /**
   * 确认 pendingEvent：写入 eventList 并更新场景显示
   */
  confirmPendingEvent() {
    if (!this._pendingEvent) return;
    const event = this._pendingEvent;
    const key = this._pendingEventKey(event);
    // previousKey：更换目标后 key 已变化，上层需删除旧位置的事件
    this.bus?.emit('confirm-event', {
      key,
      event: { ...event },
      previousKey: this._previousEventKey
    });
    this._pendingEvent = null;
    this._pendingEditKey = null;
    this._previousEventKey = null;
    this._clearPendingPointMarker();
    this._hideAudioRange();
    this.pickType = 0;
  }

  /**
   * 取消 pendingEvent：清掉场景占位
   */
  cancelPendingEvent() {
    this._clearPendingEvent();
    this.pickType = 0;
  }

  _clearPendingEvent() {
    this._pendingEvent = null;
    this._pendingEditKey = null;
    this._previousEventKey = null;
    this._clearPendingPointMarker();
    this._hideAudioRange();
  }

  _clearPendingPointMarker() {
    if (this._pendingPointMarker) {
      this.scene.remove(this._pendingPointMarker);
      this._pendingPointMarker = null;
    }
  }

  /**
   * pendingEvent 在 eventList 中的 key
   */
  _pendingEventKey(event) {
    // 编辑既有事件时使用原 key 写回，避免坐标重新编码后 key 漂移
    if (this._pendingEditKey) return this._pendingEditKey;
    if (event.kind === 'point') {
      const p = event.target || {};
      return `point_${p.x.toFixed(2)}_${p.y.toFixed(2)}_${p.z.toFixed(2)}`;
    }
    return event.target || '';
  }

  /**
   * 解析 point_x_y_z 形式的 key 为 { x, y, z }
   */
  _parsePointKey(key) {
    try {
      const [x, y, z] = key.substring(6).split('_').map(Number);
      if ([x, y, z].some((v) => Number.isNaN(v))) return null;
      return { x, y, z };
    } catch (e) {
      return null;
    }
  }

  /**
   * 创建点标记（球 + 圆环 + 竖直指示线），用于待编辑点事件占位与点事件高亮。
   * 尺寸随模型尺度缩放、并抬升到表面之上，保证在大型场景中清晰可见。
   */
  _createPointMarker(point) {
    const size = this._markerSize();
    const lift = size * 2;
    const group = new THREE.Group();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(size * 0.7, 16, 16),
      new THREE.MeshBasicMaterial({ color: HIGHLIGHT_COLOR, transparent: true, opacity: 0.9 })
    );
    sphere.position.set(point.x, point.y + lift, point.z);
    group.add(sphere);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(size, size * 0.06, 8, 32),
      new THREE.MeshBasicMaterial({ color: HIGHLIGHT_COLOR })
    );
    ring.position.set(point.x, point.y + lift, point.z);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
    // 从表面延伸到标记的指示线
    const line = new THREE.Mesh(
      new THREE.CylinderGeometry(size * 0.04, size * 0.04, lift, 8),
      new THREE.MeshBasicMaterial({ color: HIGHLIGHT_COLOR })
    );
    line.position.set(point.x, point.y + lift / 2, point.z);
    group.add(line);
    return group;
  }

  /**
   * 点标记尺寸：随模型尺度缩放（在 _resetCamera 时缓存）
   */
  _markerSize() {
    return this._markerSizeCache || 1.2;
  }

  /**
   * 人眼高度：动态随模型尺度。
   * 街道（真实比例 1:1）→ 约 1.7m；地形/航拍等大场景按盒对角线 0.3% 上浮。
   */
  getEyeHeight() {
    const boxSize = this._modelBoxSize || 0;
    return Math.max(CAMERA_HEIGHT, boxSize * 0.003);
  }

  _showPendingPointMarker(point) {
    this._clearPendingPointMarker();
    this._pendingPointMarker = this._createPointMarker(point);
    this.scene.add(this._pendingPointMarker);
  }

  /**
   * 高亮点事件：在场景中对应的坐标位置放置高亮标记
   * pointKey 形如 point_x_y_z
   */
  setHighlightPoint(pointKey) {
    const point = this._parsePointKey(pointKey);
    if (!point) return;
    // 切换为点高亮：先清除节点材质高亮与旧点标记
    this._clearHighlight();
    this._highlightPointMarker = this._createPointMarker(
      new THREE.Vector3(point.x, point.y, point.z)
    );
    this.scene.add(this._highlightPointMarker);
  }

  _clearHighlightPointMarker() {
    if (this._highlightPointMarker) {
      this.scene.remove(this._highlightPointMarker);
      this._highlightPointMarker = null;
    }
  }

  setHighlightNode(nodeName) {
    if (!nodeName) {
      this._highlightNodeName = '';
      this._clearHighlight();
      return;
    }
    // 点事件 key：高亮对应坐标点
    if (nodeName.startsWith('point_')) {
      if (nodeName === this._highlightNodeName) return;
      this._highlightNodeName = nodeName;
      this.setHighlightPoint(nodeName);
      return;
    }
    // 与当前高亮目标一致时跳过重建（场景点击已同步高亮，store watch 会重复触发）
    if (nodeName === this._highlightNodeName && this._highlightOriginalMaterials.size > 0) return;
    this._highlightNodeName = nodeName;
    const obj = this.scene.getObjectByName(nodeName);
    this._applyHighlight(obj ? [obj] : []);
  }

  /**
   * 高亮指定对象：将目标节点的材质替换为高亮材质，保留原材质以便清除时恢复。
   * 相比 overlay 覆盖层方案（每个 mesh 新建覆盖 Mesh），本方案零新增 draw call、
   * 无几何创建，多 mesh 大模型下毫秒级完成，点击后立即生效。
   */
  _applyHighlight(objects) {
    this._clearHighlight();
    if (!objects || objects.length === 0) return;
    objects.forEach((obj) => {
      obj.traverse((child) => {
        if (child.isMesh) {
          this._highlightOriginalMaterials.set(child, child.material);
          child.material = Array.isArray(child.material)
            ? child.material.map((m) => this._buildHighlightMaterial(m))
            : this._buildHighlightMaterial(child.material);
        }
      });
    });
    this._highlightNodeName = objects[0]?.name || '';
  }

  /**
   * 生成高亮材质：克隆原材质并叠加黄色高亮，保留纹理与光影外观
   */
  _buildHighlightMaterial(original) {
    const mat = original.clone();
    if (mat.emissive) {
      // PBR / Lambert 材质：叠加黄色自发光
      mat.emissive = new THREE.Color(HIGHLIGHT_COLOR);
      mat.emissiveIntensity = 0.5;
      mat.emissiveMap = null;
    } else {
      // 基础材质：整体向黄色偏移
      mat.color = new THREE.Color(HIGHLIGHT_COLOR).lerp(mat.color, 0.4);
    }
    return mat;
  }

  _clearHighlight() {
    this._highlightOriginalMaterials.forEach((orig, mesh) => {
      mesh.material = orig;
    });
    this._highlightOriginalMaterials.clear();
    // 切换高亮目标时同步清理点事件标记
    this._clearHighlightPointMarker();
  }

  setNodesVisible(hideNodes = []) {
    if (!this.model) return;
    this.model.traverse((obj) => {
      obj.visible = !hideNodes.includes(obj.name);
    });
  }

  /**
   * 在场景中放置「初始视角」标记 icon，表示初始视角已设置。
   * 用 Canvas 绘制取景器 icon + InteractSprite 保持恒定可读大小，大场景也清晰可见。
   * cameraPosition 即实际相机位置，标记放在该点上表达观察起点。
   */
  setCameraMarker(point) {
    if (!this._cameraMarker) {
      this._cameraMarker = this._createCameraIcon({ nodeName: '__camera_marker__' });
      this.scene.add(this._cameraMarker);
      // 固定跟随一个矢量点：位置由矢量给定，缩放交给 InteractSprite（screen-constant 可读大小）
      this._cameraMarkerTarget = new THREE.Vector3();
      InteractSprite.stickToObject(this._cameraMarker, this._cameraMarkerTarget);
    }
    this._cameraMarkerTarget.set(point.x, point.y, point.z);
    this._cameraMarker.position.copy(this._cameraMarkerTarget);
  }

  clearCameraMarker() {
    if (this._cameraMarker) {
      this.scene.remove(this._cameraMarker);
      InteractSprite.unstick(this._cameraMarker);
      this._cameraMarker.material?.map?.dispose?.();
      this._cameraMarker.material?.dispose?.();
      this._cameraMarker = null;
      this._cameraMarkerTarget = null;
    }
  }

  _onSceneClick = (e) => {
    // 如果发生了拖动（mousedown 到 mouseup 期间位移超阈值），忽略该次点击
    if (this._wasDragging) {
      this._wasDragging = false;
      return;
    }
    if (!this.model) return;
    const clickPoint = new THREE.Vector2();
    const clickScreenX = e.clientX || (e.changedTouches && e.changedTouches[0].clientX);
    const clickScreenY = e.clientY || (e.changedTouches && e.changedTouches[0].clientY);
    if (clickScreenX == null || clickScreenY == null) return;

    // clientX/Y 是相对视口的坐标，canvas 前有左侧面板/顶栏，必须减去容器偏移再归一化，
    // 否则射线整体偏移，拾取点会偏离鼠标位置
    const rect = this.container.getBoundingClientRect();
    clickPoint.x = ((clickScreenX - rect.left) / rect.width) * 2 - 1;
    clickPoint.y = -((clickScreenY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(clickPoint, this.camera);

    // 编辑器：事件图标优先命中 → 选择对应节点 / 音频图标进入参数调整（仅普通选择态）
    if (this.mode === 'editor' && this.pickType === 0) {
      for (const sprite of this.name2TriggerNode.values()) {
        if (!sprite.isSprite) continue;
        const hits = this.raycaster.intersectObject(sprite, false);
        if (hits.length > 0) {
          const name = sprite.userData?.nodeName;
          if (name) {
            // 点事件没有对应模型节点，仅选中列表项；节点事件高亮模型。统一打开该事件的编辑弹窗
            if (!name.startsWith('point_')) {
              const obj = this.scene.getObjectByName(name);
              if (obj) this._applyHighlight([obj]);
            }
            this.bus?.emit('event-icon-click', name);
          }
          return;
        }
      }
    }

    const intersects = this.raycaster.intersectObjects(this.model.children, true);
    if (intersects.length === 0) return;

    let clickObj = intersects[0].object;
    const point = intersects[0].point;
    // 从命中的 mesh 沿父链向上，选中「最近的有名字的节点」。
    // 与节点列表（_buildNodeTree 只暴露命名节点）保持一致，避免选中最顶层的父分组。
    while (clickObj !== this.model && clickObj.parent && !clickObj.name) {
      clickObj = clickObj.parent;
    }

    if (this.pickType === 2) {
      // 初始视角：优先在「地面节点」表面拾取，避免楼顶/墙体遮挡射线导致相机被抬到半空；
      // 无地面节点时退化为模型整体表面；仍无命中（模型无底面）时回退到虚拟地面平面。
      const groundName = this._currentConfig?.groundNode;
      const groundNode = groundName ? this.scene.getObjectByName(groundName) : null;
      const groundHits = this.raycaster.intersectObjects(
        groundNode ? [groundNode] : this.model.children,
        true
      );
      const eye = this.getEyeHeight();
      let p = null;
      if (groundHits.length > 0) {
        p = groundHits[0].point;
      } else if (this.model) {
        const floorY = new THREE.Box3().setFromObject(this.model).min.y;
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -floorY);
        p = this.raycaster.ray.intersectPlane(plane, new THREE.Vector3());
      }
      if (!p) return;
      // 地面漫游：拾取点沿世界 Y 抬升人眼高度（第一人称站位）；
      // 自由飞行：以拾取点为起点，并略向上抬升，避免贴进楼顶结构、保证能看全景
      const isFly = this._currentConfig?.roamMode === 'fly';
      let cameraPoint;
      if (isFly) {
        const box = new THREE.Box3().setFromObject(this.model);
        const h = Math.max(box.max.y - box.min.y, 0);
        const lift = Math.max(h * 0.06, this.getEyeHeight() * 1.5);
        cameraPoint = { x: p.x, y: p.y + lift, z: p.z };
      } else {
        cameraPoint = { x: p.x, y: p.y + eye, z: p.z };
      }
      this.bus?.emit('pick-camera', { point: cameraPoint, nodeName: groundName || clickObj.name });
      return;
    }
    if (this.pickType === 3) {
      const target = { x: point.x, y: point.y, z: point.z };
      // 更换点事件位置：保留已编辑字段，仅更新目标
      if (this._repickingTarget && this._pendingEvent) {
        this._pendingEvent.target = target;
        // 保留最初 key，更新当前 key 为新坐标（注意 _pendingEditKey 此刻仍是旧 key，须直接按 target 计算）
        this._previousEventKey = this._previousEventKey || this._pendingEditKey;
        this._pendingEditKey = `point_${target.x.toFixed(2)}_${target.y.toFixed(2)}_${target.z.toFixed(2)}`;
        this._showPendingPointMarker(point);
        this._repickingTarget = false;
        this.pickType = 0;
        this._syncAudioRange(this._pendingEvent);
        this.bus?.emit('add-event-picked', this._pendingEventPayload());
        return;
      }
      // 点事件：在点击位置放占位圆点，弹窗编辑期间不入库
      this._pendingEvent = {
        kind: 'point',
        target,
        type: 1,
        name: '',
        modalContent: { title: '', text: '' },
        jumpContent: { toSceneId: '' },
        seniorContent: { type: 0, questionList: [], audioUrl: '' },
        audioContent: this._createDefaultAudioContent()
      };
      this._showPendingPointMarker(point);
      this._syncAudioRange(this._pendingEvent);
      this.bus?.emit('add-event-picked', this._pendingEventPayload());
      return;
    }
    if (this.pickType === 4) {
      // 更换节点事件目标：保留已编辑字段，仅更新目标
      if (this._repickingTarget && this._pendingEvent) {
        this._pendingEvent.target = clickObj.name;
        // 保留最初 key，更新当前 key 为新节点名
        this._previousEventKey = this._previousEventKey || this._pendingEditKey;
        this._pendingEditKey = clickObj.name;
        this._applyHighlight([clickObj]);
        this._repickingTarget = false;
        this.pickType = 0;
        this._syncAudioRange(this._pendingEvent);
        this.bus?.emit('add-event-picked', this._pendingEventPayload());
        return;
      }
      // 节点事件：高亮节点作为占位，弹窗编辑期间不入库
      this._pendingEvent = {
        kind: 'node',
        target: clickObj.name,
        type: 1,
        name: '',
        modalContent: { title: '', text: '' },
        jumpContent: { toSceneId: '' },
        seniorContent: { type: 0, questionList: [], audioUrl: '' },
        audioContent: this._createDefaultAudioContent()
      };
      this._applyHighlight([clickObj]);
      this._syncAudioRange(this._pendingEvent);
      this.bus?.emit('add-event-picked', this._pendingEventPayload());
      return;
    }
    // 选择节点：整体高亮 + 上报事件（仅编辑器；预览里事件触发走上层 handleClick，
    // 此处不应再对模型做高亮/选中，避免点击事件时模型闪高亮）
    if (this.mode === 'editor') {
      this._applyHighlight([clickObj]);
      this.bus?.emit('select-node', clickObj.name);
    }
  };

  // ============= 预览器交互 =============

  setControllerEnable(b) {
    if (this.controls) this.controls.enabled = !!b;
  }

  /**
   * 通用聚焦：保持相机姿态（朝向）完全不变，只平移相机位置，
   * 使目标点落在目标屏幕 NDC 位置。
   *
   * 原理：透视相机中某点的屏幕投影只取决于「相机 → 目标」的方向
   * （同一射线上的相机位置对该点投影完全相同），与距离无关。
   * 因此把相机沿「目标方向」平移，即可精确把目标点送到目标 NDC，
   * 全程零旋转 → 无滚转、城市不倾斜，落点由点击瞬间状态唯一确定。
   * @param {object} object 目标（sprite 或节点）
   * @param {{x: number|null, y: number|null}} target NDC 目标坐标，null 表示该方向不动
   */
  _focusObject(object, target = {}, duration = 700) {
    if (!object) return Promise.resolve();
    // 动画互斥：新聚焦/还原前终止上一次相机动画
    this._stopCameraTween();

    this._focusRestoreState = {
      position: this.camera.position.clone(),
      quaternion: this.camera.quaternion.clone()
    };
    InteractSprite.freezeStick = true;
    this.setControllerEnable(false);
    // 关键：桌面端第一人称控制器在 mouseup 时也会把「点击事件 icon」当作
    // 「点击地面移动」，另起 1000ms moveTween；若不终止，聚焦动画（700ms）结束后
    // 这个残留 tween 还会把相机拉向点击点（表现为「动画结束后场景又动一次」）。
    // 此处终止控制器移动 tween，避免与聚焦/弹窗冲突。
    if (this.controls?.moveTween) {
      this.controls.moveTween.stop();
      this.controls.moveTween = null;
    }

    // 目标世界坐标：sprite 取自身位置；节点取包围盒中心
    const worldPos = new THREE.Vector3();
    if (object.isSprite) {
      object.getWorldPosition(worldPos);
    } else {
      new THREE.Box3().setFromObject(object).getCenter(worldPos);
    }

    const projected = worldPos.clone().project(this.camera);
    // 无需移动（两个方向都未调整）
    if (target.x == null && target.y == null) {
      InteractSprite.freezeStick = false;
      this.setControllerEnable(true);
      return Promise.resolve();
    }

    // NDC → 相机空间目标方向（相机前方为 z = -1）
    const halfFovV = THREE.MathUtils.degToRad(this.camera.fov * 0.5);
    const halfFovH = Math.atan(Math.tan(halfFovV) * this.camera.aspect);
    const targetNdcX = target.x ?? projected.x; // null → 保持当前水平位置
    const targetNdcY = target.y ?? projected.y; // null → 保持当前垂直位置
    const dirCam = new THREE.Vector3(
      targetNdcX * Math.tan(halfFovH),
      targetNdcY * Math.tan(halfFovV),
      -1
    ).normalize();

    // 目标世界方向：相机姿态不变，仅把相机空间方向映射回世界
    const dirWorld = dirCam.clone().applyQuaternion(this.camera.quaternion);

    // 新相机位置：目标沿 dirWorld 反方向、保持与目标距离不变
    const distance = this.camera.position.distanceTo(worldPos);
    const goalPos = worldPos.clone().addScaledVector(dirWorld, -distance);

    const startPos = this.camera.position.clone();
    const fake = { t: 0 };
    return new Promise((resolve) => {
      this._cameraTween = new TWEEN.Tween(fake)
        .to({ t: 1 }, duration)
        .easing(TWEEN.Easing.Quartic.InOut)
        .onUpdate(() => {
          this.camera.position.lerpVectors(startPos, goalPos, fake.t);
          InteractSprite.updateStick();
        })
        .onComplete(() => {
          this._cameraTween = null;
          resolve();
        })
        .start();
    });
  }

  _stopCameraTween() {
    if (this._cameraTween) {
      this._cameraTween.stop();
      this._cameraTween = null;
    }
  }

  /**
   * 弹窗事件：弹窗固定屏幕正中间，icon 按点击瞬间的原始屏幕位置
   * 贴到弹窗对应侧边中心（原始在左半 → 弹窗左侧，右半 → 弹窗右侧），垂直居中留小间距。
   * 侧边判定基于点击时视角，点击后结果确定，不随动画过程漂移。
   */
  focusObjectForModal(object) {
    if (!object) return;
    const worldPos = new THREE.Vector3();
    if (object.isSprite) {
      object.getWorldPosition(worldPos);
    } else {
      new THREE.Box3().setFromObject(object).getCenter(worldPos);
    }
    const ndc = worldPos.clone().project(this.camera);
    // 弹窗宽度与 Preview.vue .card 保持一致（520px，上限 90vw），icon 紧贴弹窗侧边中心
    const cardWidth = Math.min(520, this.container.offsetWidth * 0.9);
    const gap = 16;
    const targetNdcX = (cardWidth + 2 * gap) / this.container.offsetWidth;
    const side = ndc.x >= 0 ? 1 : -1;
    this._focusObject(object, { x: side * targetNdcX, y: 0 });
  }

  /**
   * 目标世界坐标 → 屏幕像素坐标（相对容器左上角）
   */
  getObjectScreenPos(object) {
    if (!object) return null;
    const worldPos = new THREE.Vector3();
    if (object.isSprite) {
      object.getWorldPosition(worldPos);
    } else {
      new THREE.Box3().setFromObject(object).getCenter(worldPos);
    }
    const ndc = worldPos.clone().project(this.camera);
    return {
      x: ((ndc.x + 1) / 2) * this.container.offsetWidth,
      y: ((1 - ndc.y) / 2) * this.container.offsetHeight
    };
  }

  /**
   * 问答事件：icon 尽量不移动。仅当垂直方向空间不足（太靠上/下）时
   * 旋转相机使 icon 垂直居中，留出问题列表空间。
   * @returns {Promise<{x, y}>} 调整完成后 icon 的最终屏幕坐标
   */
  async prepareQuestionList(object, rect) {
    if (!object) return null;
    const pos = this.getObjectScreenPos(object);
    const margin = Math.min(rect.height * 0.2, 160);
    if (pos.y < margin || pos.y > rect.height - margin) {
      await this._focusObject(object, { x: null, y: 0 });
    }
    return this.getObjectScreenPos(object);
  }

  /**
   * 还原相机到聚焦前状态，并解除 icon 冻结、恢复控制器
   */
  restoreCamera() {
    const state = this._focusRestoreState;
    if (!state) return;
    // 还原动画也纳入互斥：快速连点时避免与新聚焦动画打架
    this._stopCameraTween();
    const startPos = this.camera.position.clone();
    const startQuat = this.camera.quaternion.clone();
    const fake = { t: 0 };
    this._cameraTween = new TWEEN.Tween(fake)
      .to({ t: 1 }, 500)
      .easing(TWEEN.Easing.Quartic.InOut)
      .onUpdate(() => {
        this.camera.position.lerpVectors(startPos, state.position, fake.t);
        this.camera.quaternion.slerpQuaternions(startQuat, state.quaternion, fake.t);
        InteractSprite.updateStick();
      })
      .onComplete(() => {
        this._cameraTween = null;
        this.camera.position.copy(state.position);
        this.camera.quaternion.copy(state.quaternion);
        this._focusRestoreState = null;
        InteractSprite.freezeStick = false;
        this.setControllerEnable(true);
        InteractSprite.updateStick();
      })
      .start();
  }

  getTriggerObject(nodeName) {
    return this.name2TriggerNode.get(nodeName);
  }

  /**
   * 通过射线检测模拟点击（预览器用）。
   * 返回 { sprite, node }：sprite 命中时优先用 sprite（即使模型被建筑遮挡也能命中），
   * 否则沿父链查找带事件的节点。
   */
  pickNodeByScreenPoint(x, y) {
    if (!this.scene) return null;
    const clickPoint = new THREE.Vector2();
    clickPoint.x = (x / this.container.offsetWidth) * 2 - 1;
    clickPoint.y = -(y / this.container.offsetHeight) * 2 + 1;
    this.raycaster.setFromCamera(clickPoint, this.camera);

    // 1) sprite 优先：交互精灵不会被建筑遮挡（sprite 后渲染，拾取也单独跑一遍）
    for (const sprite of this.name2TriggerNode.values()) {
      if (!sprite.isSprite) continue;
      const spriteHits = this.raycaster.intersectObject(sprite, false);
      if (spriteHits.length > 0 && this._hasEvent(sprite.userData)) {
        return { sprite, node: sprite };
      }
    }

    // 2) 回落到模型节点
    const intersects = this.raycaster.intersectObject(this.scene, true);
    if (intersects.length === 0) return null;
    let clickObj = intersects[0].object;
    while (clickObj && clickObj !== this.scene) {
      if (clickObj !== this.groundObj && this._hasEvent(clickObj.userData)) {
        return { sprite: null, node: clickObj };
      }
      clickObj = clickObj.parent;
    }
    return null;
  }

  _hasEvent(userData = {}) {
    const { jumpContent, seniorContent, modalContent, audioContent } = userData;
    return Boolean(
      (modalContent && (modalContent.text || modalContent.title)) ||
      (jumpContent && jumpContent.toSceneId) ||
      (seniorContent && seniorContent.questionList && seniorContent.questionList.length) ||
      // type=4 3D 音频事件：带 url 即可被拾取（用于 autoplay=false 时点击节点触发播放）
      (audioContent && audioContent.url)
    );
  }

  // ============= 灯光/色调控制 =============

  updateToneMapping(toneMapping) {
    this.renderer.toneMapping = toneMapping;
  }

  updateToneMappingExposure(value) {
    this.renderer.toneMappingExposure = value;
  }

  updateAmbient(color, intensity) {
    this.ambientLight.color = new THREE.Color(color);
    this.ambientLight.intensity = intensity;
  }

  updateDirect(color, intensity) {
    this.directLight.color = new THREE.Color(color);
    this.directLight.intensity = intensity;
  }

  toggleLight(open) {
    const visible = !!open;
    this.ambientLight.visible = visible;
    this.directLight.visible = visible;
  }

  // ============= 渲染循环 =============

  _animate = (time) => {
    // 帧间隔（秒），用于摇杆移动/环顾的增量计算
    const delta = this._lastFrameTime ? (time - this._lastFrameTime) / 1000 : 0.016;
    this._lastFrameTime = time;
    if (this.mode === 'preview') {
      TWEEN.update();
      this.controls?.update?.(delta);
    }
    // 编辑器/预览都要刷新交互精灵（编辑器里是音乐图标）的位置与朝向
    InteractSprite.updateStick();
    this.renderer.render(this.scene, this.camera);
    this.animationId = requestAnimationFrame(this._animate);
  };

  start() {
    if (!this.animationId) this._animate();
  }

  // ============= 销毁 =============

  dispose() {
    // 令牌自增：使所有在途的模型 / HDR 加载结果作废
    this._loadToken++;
    this._hdrToken++;
    cancelAnimationFrame(this.animationId);
    this.animationId = 0;
    window.removeEventListener('resize', this._onResize);
    this.renderer.domElement.removeEventListener('mousedown', this._onPointerDown);
    this.renderer.domElement.removeEventListener('mouseup', this._onPointerUp);
    this.renderer.domElement.removeEventListener('click', this._onSceneClick);
    this.renderer.domElement.removeEventListener('touchstart', this._onPointerDown);
    this.renderer.domElement.removeEventListener('touchend', this._onPointerUp);
    this._clearScene();
    if (this.controls) this.controls.removeEvents?.();
    this.renderer.dispose();
    THREE.Cache.clear();
  }
}
