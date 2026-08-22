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

const isGlbUrl = (url) => {
  try {
    return new URL(url, location.origin).pathname.toLowerCase().endsWith('.glb');
  } catch {
    return false;
  }
};

const parseGltf = (data, path) =>
  new Promise((resolve, reject) => gltfLoader.parse(data, path, (gltf) => resolve(gltf.scene), reject));

/**
 * 流式读取一次响应，按字节回调进度。
 * @returns {Promise<ArrayBuffer>}
 */
async function streamResponse(res, onProgress) {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body) {
    const buf = await res.arrayBuffer();
    onProgress && onProgress(buf.byteLength, total);
    return buf;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress && onProgress(loaded, total);
  }
  const out = new Uint8Array(loaded);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.byteLength;
  }
  return out.buffer;
}

/**
 * 加载 GLB / GLTF 模型（带真实字节下载进度 + 进程内复用）。
 * GLB 单文件、GLTF（JSON + bin + 纹理）都做流式下载并按字节上报，下载完成后再进入解析阶段。
 * @param {string} url
 * @param {string} ext 格式后缀（glb / gltf）
 * @param {(p:{stage:string,loaded:number,total:number})=>void} onStage
 *   stage：'download'（字节下载中）、'parse'（解析/加载中）、'done'（完成）
 * @returns {Promise<import('three').Object3D>}
 */
export const loadModel = async (url, ext = '', onStage = () => {}) => {
  const cached = modelCache.get(url);
  if (cached) {
    onStage({ stage: 'done', loaded: 1, total: 1 });
    return cached;
  }

  const binary = isGlbUrl(url) || ext === 'glb';
  const path = url.slice(0, url.lastIndexOf('/') + 1);

  let scene;
  if (binary) {
    // 单文件 GLB：直接流式下载（带真实字节进度），再解析
    onStage({ stage: 'download', loaded: 0, total: 1 });
    const res = await fetch(url);
    const buf = await streamResponse(res, (loaded, total) =>
      onStage({ stage: 'download', loaded, total })
    );
    onStage({ stage: 'parse', loaded: 0, total: 1 });
    scene = await parseGltf(buf, path);
  } else {
    // GLTF JSON + 外部 bin / 纹理：先读 JSON，再并行流式下载全部外部资源
    onStage({ stage: 'download', loaded: 0, total: 1 });
    const mainRes = await fetch(url);
    if (!mainRes.ok) throw new Error(`HTTP ${mainRes.status}`);
    const json = JSON.parse(await mainRes.text());

    // 收集需要下载的外部资源（跳过 data: 内嵌）
    const uris = [];
    (json.buffers || []).forEach((b) => {
      if (b.uri && !/^data:/i.test(b.uri)) uris.push(b.uri);
    });
    (json.images || []).forEach((im) => {
      if (im.uri && !/^data:/i.test(im.uri)) uris.push(im.uri);
    });

    // 打开所有外部请求，先拿到各文件字节长度（body 尚未读取）
    const opened = await Promise.all(
      uris.map(async (u) => {
        const full = /^https?:/i.test(u) ? u : path + u;
        const res = await fetch(full);
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${u}`);
        return { u, res, len: Number(res.headers.get('content-length')) || 0 };
      })
    );
    const total = opened.reduce((s, o) => s + o.len, 0);
    const totalKnown = total > 0;

    // 并行流式下载，累计字节上报
    let loadedBytes = 0;
    const prevOf = new Map();
    const blobs = new Map(); // uri -> blob URL
    await Promise.all(
      opened.map(async (o) => {
        const buf = await streamResponse(o.res, (loaded) => {
          const prev = prevOf.get(o.u) || 0;
          loadedBytes += loaded - prev;
          prevOf.set(o.u, loaded);
          onStage({ stage: 'download', loaded: loadedBytes, total: totalKnown ? total : 0 });
        });
        blobs.set(o.u, URL.createObjectURL(new Blob([buf])));
      })
    );

    // 用 blob URL 替换外部资源引用，交给 GLTFLoader 解析
    json.buffers.forEach((b) => {
      if (b.uri && blobs.has(b.uri)) b.uri = blobs.get(b.uri);
    });
    json.images.forEach((im) => {
      if (im.uri && blobs.has(im.uri)) im.uri = blobs.get(im.uri);
    });
    onStage({ stage: 'parse', loaded: 0, total: 1 });
    scene = await parseGltf(JSON.stringify(json), path);
    blobs.forEach((u) => URL.revokeObjectURL(u));
  }

  scene.userData.__cachedModel = true;
  modelCache.set(url, scene);
  onStage({ stage: 'done', loaded: 1, total: 1 });
  return scene;
};

/**
 * 加载 HDR 环境贴图
 */
export const loadHDR = (url, onProgress = () => {}) => {
  return new Promise((resolve, reject) => {
    rgbeLoader.load(url, resolve, onProgress, reject);
  });
};
