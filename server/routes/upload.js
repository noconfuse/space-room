import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import JSZip from 'jszip';
import { authRequired } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// 上传目录可通过 UPLOAD_DIR 覆盖（docker 部署时挂载持久卷）；默认 server/uploads
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const router = Router();
router.use(authRequired);

const MODEL_EXTS = ['glb', 'gltf'];
const AUDIO_EXTS = ['mp3', 'wav', 'ogg'];

/**
 * 各类型上传上限（收紧到合理值）：
 * - 模型 200MB：浏览器端超大模型实际加载/渲染压力很大，上限放宽不等于可用；
 * - HDR 50MB：环境贴图过大会拖慢加载与解码；
 * - 音频 30MB：音频会打进发布产物，过大导致包膨胀。
 */
const MAX_MB = { model: 200, hdr: 50, audio: 30 };

const makeUploader = (maxMB) =>
  multer({ storage: multer.memoryStorage(), limits: { fileSize: maxMB * 1024 * 1024 } });

/** 将 multer 的 LIMIT_FILE_SIZE 错误转成友好提示 */
const uploadErr = (maxMB, label) => (err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: `${label}不能超过 ${maxMB}MB` });
  }
  next(err);
};

const extOf = (name) => name.split('.').pop()?.toLowerCase() || '';

/** 防止 zip 路径穿越：仅保留普通相对路径段 */
function safeRelPath(relPath) {
  const parts = relPath.split('/').filter((p) => p && p !== '.' && p !== '..');
  return parts.length ? parts.join('/') : null;
}

/**
 * POST /api/upload/model  (multipart: file)
 * 单文件（.glb / .gltf）或 .zip 压缩包。
 * 文件持久化到 server/uploads/<id>/，zip 会解压并按 glb > gltf 优先级定位模型入口文件，
 * 通过 /uploads/<id>/... 静态路径长期访问。
 * -> { url, ext, name }
 */
router.post(
  '/model',
  makeUploader(MAX_MB.model).single('file'),
  uploadErr(MAX_MB.model, '模型文件'),
  async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ message: '未接收到文件' });

    const ext = extOf(file.originalname || '');
    if (ext === 'zip') {
      try {
        return await handleZip(file, res);
      } catch (e) {
        console.error('zip 解压失败:', e);
        return res.status(400).json({ message: e.message || 'zip 解压失败' });
      }
    }
    if (!MODEL_EXTS.includes(ext)) {
      return res.status(400).json({ message: '仅支持 .glb / .gltf 或 .zip' });
    }

    const id = randomUUID();
    const dir = path.join(UPLOAD_DIR, id);
    fs.mkdirSync(dir, { recursive: true });
    const name = `scene.${ext}`;
    fs.writeFileSync(path.join(dir, name), file.buffer);
    res.json({ url: `/uploads/${id}/${name}`, ext, name: file.originalname });
  }
);

/**
 * POST /api/upload/hdr  (multipart: file)
 * 环境贴图（.hdr）持久化到 server/uploads/<id>/，通过 /uploads/<id>/... 长期访问。
 * -> { url, name }
 */
router.post(
  '/hdr',
  makeUploader(MAX_MB.hdr).single('file'),
  uploadErr(MAX_MB.hdr, 'HDR 文件'),
  (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ message: '未接收到文件' });

    const ext = extOf(file.originalname || '');
    if (ext !== 'hdr') return res.status(400).json({ message: '仅支持 .hdr 格式' });

    const id = randomUUID();
    const dir = path.join(UPLOAD_DIR, id);
    fs.mkdirSync(dir, { recursive: true });
    const name = 'hdr.hdr';
    fs.writeFileSync(path.join(dir, name), file.buffer);
    res.json({ url: `/uploads/${id}/${name}`, name: file.originalname });
  }
);

// 音频事件支持 .mp3 / .wav / .ogg 三大通用浏览器格式；
// m4a/aac 在 Safari 原生支持但 Chrome/Firefox 走系统的 fdk-aac 解码可能缺失，故限制在前三种
/**
 * POST /api/upload/audio  (multipart: file)
 * 音频事件源（节点 / 点事件）。持久化到 server/uploads/<id>/audio.<ext>，
 * 通过 /uploads/<id>/... 长期访问。文件大小上限 30MB，避免发布产物过大。
 * -> { url, ext, name }
 */
router.post(
  '/audio',
  makeUploader(MAX_MB.audio).single('file'),
  uploadErr(MAX_MB.audio, '音频文件'),
  (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ message: '未接收到文件' });

    const ext = extOf(file.originalname || '');
    if (!AUDIO_EXTS.includes(ext)) {
      return res.status(400).json({ message: '仅支持 .mp3 / .wav / .ogg 格式' });
    }

    const id = randomUUID();
    const dir = path.join(UPLOAD_DIR, id);
    fs.mkdirSync(dir, { recursive: true });
    const name = `audio.${ext}`;
    fs.writeFileSync(path.join(dir, name), file.buffer);
    res.json({ url: `/uploads/${id}/${name}`, ext, name: file.originalname });
  }
);

async function handleZip(file, res) {
  const zip = await JSZip.loadAsync(file.buffer);
  const entries = [];
  zip.forEach((relPath, entry) => {
    if (!entry.dir) entries.push({ relPath, entry });
  });
  if (!entries.length) return res.status(400).json({ message: 'zip 压缩包为空' });

  // 按优先级定位模型入口文件
  let modelEntry = null;
  for (const fmt of MODEL_EXTS) {
    modelEntry = entries.find(({ relPath }) => extOf(relPath) === fmt);
    if (modelEntry) break;
  }
  if (!modelEntry) {
    return res.status(400).json({
      message: 'zip 内未找到模型文件（支持 .glb / .gltf）'
    });
  }

  const id = randomUUID();
  const dir = path.join(UPLOAD_DIR, id);
  fs.mkdirSync(dir, { recursive: true });

  // 解压安全保护：限制文件数与解压后总大小，防止 zip bomb / 资源无限膨胀
  const MAX_FILES = 1000;
  const MAX_UNZIP_MB = 600;
  if (entries.length > MAX_FILES) {
    return res.status(400).json({ message: '压缩包内文件过多（超过 1000 个），请精简后重试' });
  }

  try {
    let totalBytes = 0;
    for (const { relPath, entry } of entries) {
      const buf = await entry.async('nodebuffer');
      totalBytes += buf.length;
      if (totalBytes > MAX_UNZIP_MB * 1024 * 1024) {
        fs.rmSync(dir, { recursive: true, force: true });
        return res.status(400).json({ message: `压缩包解压后过大（超过 ${MAX_UNZIP_MB}MB），请精简后重试` });
      }
      const safe = safeRelPath(relPath);
      if (!safe) continue;
      const full = path.join(dir, safe);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, buf);
    }
    const url = `/uploads/${id}/${safeRelPath(modelEntry.relPath)}`;
    res.json({ url, ext: extOf(modelEntry.relPath), name: modelEntry.relPath.split('/').pop() });
  } catch (e) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw e;
  }
}

export default router;
