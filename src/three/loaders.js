import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

const rgbeLoader = new RGBELoader();

const gltfLoader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
// 相对路径：主应用以 / 为根，发布包在任意子路径下均可用（随包分发 ./draco/）
dracoLoader.setDecoderPath('./draco/');
gltfLoader.setDRACOLoader(dracoLoader);

// 已解析模型缓存：同一模型在编辑器 / 预览 / 发布之间复用，
// 避免反复下载 + 反复解析（GLTF 解码 / 纹理上传）。
// 注意：缓存实例为共享对象，引擎卸载时不会 dispose 它（见 SceneEngine._disposeObject 对 __cachedModel 的保护）。
const modelCache = new Map(); // url -> Object3D

/**
 * 加载 GLB / GLTF 模型（带分阶段进度 + 进程内复用）。
 * @param {string} url
 * @param {string} ext 格式后缀（glb / gltf，兼容旧数据无该字段的情况）
 * @param {(p:{stage:string,loaded:number,total:number})=>void} onStage
 *   stage 取值：'download'（下载中，loaded/total 为字节比例）、'parse'（解析/加载中）、'done'（完成）
 * @returns {Promise<import('three').Object3D>}
 */
export const loadModel = (url, ext = '', onStage = () => {}) => {
  const cached = modelCache.get(url);
  if (cached) {
    // 已加载过：直接复用，不再下载与解析
    onStage({ stage: 'done', loaded: 1, total: 1 });
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        const scene = gltf.scene;
        scene.userData.__cachedModel = true;
        modelCache.set(url, scene);
        onStage({ stage: 'done', loaded: 1, total: 1 });
        resolve(scene);
      },
      (p) => {
        const loaded = p?.loaded ?? 0;
        const total = p?.total ?? 0;
        onStage({ stage: 'download', loaded, total });
        // 字节下载完成，进入解析/加载阶段（纹理解码、GPU 上传等仍可能耗时）
        if (total > 0 && loaded >= total) {
          onStage({ stage: 'parse', loaded: 0, total: 1 });
        }
      },
      reject
    );
  });
};

/**
 * 加载 HDR 环境贴图
 */
export const loadHDR = (url, onProgress = () => {}) => {
  return new Promise((resolve, reject) => {
    rgbeLoader.load(url, resolve, onProgress, reject);
  });
};
