import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

const rgbeLoader = new RGBELoader();

const gltfLoader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
// 相对路径：主应用以 / 为根，发布包在任意子路径下均可用（随包分发 ./draco/）
dracoLoader.setDecoderPath('./draco/');
gltfLoader.setDRACOLoader(dracoLoader);

/**
 * 加载 GLB / GLTF 模型
 * @param {string} url
 * @param {function} onProgress 加载进度回调
 * @returns {Promise<import('three').GLTF>}
 */
export const loadGltf = (url, onProgress = () => {}) => {
  return new Promise((resolve, reject) => {
    gltfLoader.load(url, resolve, onProgress, reject);
  });
};

/**
 * 加载模型（目前仅支持 GLB / GLTF）
 * @param {string} url
 * @param {string} ext 格式后缀（glb / gltf）
 */
export const loadModel = (url, ext = '', onProgress = () => {}) => {
  return loadGltf(url, onProgress).then((gltf) => gltf.scene);
};

/**
 * 加载 HDR 环境贴图
 */
export const loadHDR = (url, onProgress = () => {}) => {
  return new Promise((resolve, reject) => {
    rgbeLoader.load(url, resolve, onProgress, reject);
  });
};
