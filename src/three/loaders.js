import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

const rgbeLoader = new RGBELoader();

const gltfLoader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
// 相对路径：主应用以 / 为根，发布包在任意子路径下均可用（随包分发 ./draco/）
dracoLoader.setDecoderPath('./draco/');
gltfLoader.setDRACOLoader(dracoLoader);

const fbxLoader = new FBXLoader();
const objLoader = new OBJLoader();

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
 * 加载 FBX 模型
 * @returns {Promise<import('three').Group>}
 */
const loadFBX = (url, onProgress = () => {}) => {
  return new Promise((resolve, reject) => {
    fbxLoader.load(url, resolve, onProgress, reject);
  });
};

/**
 * 加载 OBJ 模型（仅几何）
 * @returns {Promise<import('three').Group>}
 */
const loadOBJ = (url, onProgress = () => {}) => {
  return new Promise((resolve, reject) => {
    objLoader.load(url, resolve, onProgress, reject);
  });
};

/**
 * 按格式分发模型加载器
 * 返回统一结果：若加载器返回 { scene, ... }（GLTF）则取 .scene，其余直接返回模型对象
 * @param {string} url
 * @param {string} ext 格式后缀（glb/gltf/fbx/obj）
 */
export const loadModel = (url, ext = '', onProgress = () => {}) => {
  const e = (ext || '').toLowerCase();
  if (e === 'fbx') return loadFBX(url, onProgress);
  if (e === 'obj') return loadOBJ(url, onProgress);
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
