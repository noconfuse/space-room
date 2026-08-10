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

const MODEL_EXTS = ['glb', 'gltf', 'fbx', 'obj'];
const MAX_MB = 300;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024 }
});

const extOf = (name) => name.split('.').pop()?.toLowerCase() || '';

/** 防止 zip 路径穿越：仅保留普通相对路径段 */
function safeRelPath(relPath) {
  const parts = relPath.split('/').filter((p) => p && p !== '.' && p !== '..');
  return parts.length ? parts.join('/') : null;
}

/**
 * POST /api/upload/model  (multipart: file)
 * 单文件（.glb / .gltf / .fbx / .obj）或 .zip 压缩包。
 * 文件持久化到 server/uploads/<id>/，zip 会解压并按 glb > gltf > fbx > obj
 * 优先级定位模型入口文件，通过 /uploads/<id>/... 静态路径长期访问。
 * -> { url, ext, name }
 */
router.post('/model', upload.single('file'), async (req, res) => {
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
    return res.status(400).json({ message: '仅支持 .glb / .gltf / .fbx / .obj 或 .zip' });
  }

  const id = randomUUID();
  const dir = path.join(UPLOAD_DIR, id);
  fs.mkdirSync(dir, { recursive: true });
  const name = `scene.${ext}`;
  fs.writeFileSync(path.join(dir, name), file.buffer);
  res.json({ url: `/uploads/${id}/${name}`, ext, name: file.originalname });
});

/**
 * POST /api/upload/hdr  (multipart: file)
 * 环境贴图（.hdr）持久化到 server/uploads/<id>/，通过 /uploads/<id>/... 长期访问。
 * -> { url, name }
 */
router.post('/hdr', upload.single('file'), (req, res) => {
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
});

// 音频事件支持 .mp3 / .wav / .ogg 三大通用浏览器格式；
// m4a/aac 在 Safari 原生支持但 Chrome/Firefox 走系统的 fdk-aac 解码可能缺失，故限制在前三种
const AUDIO_EXTS = ['mp3', 'wav', 'ogg'];
const AUDIO_MAX_MB = 30;

/**
 * POST /api/upload/audio  (multipart: file)
 * 音频事件源（节点 / 点事件）。持久化到 server/uploads/<id>/audio.<ext>，
 * 通过 /uploads/<id>/... 长期访问。文件大小上限 30MB，避免发布产物过大。
 * -> { url, ext, name }
 */
router.post('/audio', upload.single('file'), (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ message: '未接收到文件' });

  const ext = extOf(file.originalname || '');
  if (!AUDIO_EXTS.includes(ext)) {
    return res.status(400).json({ message: '仅支持 .mp3 / .wav / .ogg 格式' });
  }
  if (file.size > AUDIO_MAX_MB * 1024 * 1024) {
    return res.status(400).json({ message: `音频文件不能超过 ${AUDIO_MAX_MB}MB` });
  }

  const id = randomUUID();
  const dir = path.join(UPLOAD_DIR, id);
  fs.mkdirSync(dir, { recursive: true });
  const name = `audio.${ext}`;
  fs.writeFileSync(path.join(dir, name), file.buffer);
  res.json({ url: `/uploads/${id}/${name}`, ext, name: file.originalname });
});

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
      message: 'zip 内未找到模型文件（支持 .glb / .gltf / .fbx / .obj）'
    });
  }

  const id = randomUUID();
  const dir = path.join(UPLOAD_DIR, id);
  fs.mkdirSync(dir, { recursive: true });
  try {
    for (const { relPath, entry } of entries) {
      const safe = safeRelPath(relPath);
      if (!safe) continue;
      const full = path.join(dir, safe);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, await entry.async('nodebuffer'));
    }
    const url = `/uploads/${id}/${safeRelPath(modelEntry.relPath)}`;
    res.json({ url, ext: extOf(modelEntry.relPath), name: modelEntry.relPath.split('/').pop() });
  } catch (e) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw e;
  }
}

export default router;
