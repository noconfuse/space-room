import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import db from '../db.js';
import { authRequired, adminRequired } from '../middleware/auth.js';
import { UPLOAD_DIR } from './upload.js';
import { PUBLISHED_DIR } from './publish.js';

const router = Router();

function parseData(str) {
  try {
    return JSON.parse(str || '{}');
  } catch {
    return {};
  }
}

/** 统计一个工作空间的场景数 / 事件数（供卡片展示） */
function countScenesEvents(data) {
  const cfg = parseData(data)?.sceneConfig || {};
  let scenes = 0;
  let events = 0;
  Object.values(cfg).forEach((scene) => {
    scenes++;
    events += Object.keys(scene?.eventList || {}).length;
  });
  return { sceneCount: scenes, eventCount: events };
}

/** 目录统计：总大小（字节）+ 文件清单（含每个文件大小） */
function dirInfo(absDir) {
  if (!absDir || !fs.existsSync(absDir)) return null;
  let size = 0;
  const files = [];
  const walk = (dir, rel = '') => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const relPath = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, relPath);
      else {
        const s = fs.statSync(full).size;
        size += s;
        files.push({ name: relPath, size: s });
      }
    }
  };
  walk(absDir);
  return { size, fileCount: files.length, files };
}

/** 从工作空间数据中收集引用的上传资源目录（/uploads/<id>/...） */
function collectResourceDirs(data) {
  const seen = new Set();
  const dirs = [];
  const addUrl = (url) => {
    if (typeof url === 'string' && url.startsWith('/uploads/')) {
      const seg = url.split('/');
      if (seg.length >= 3 && !seen.has(seg[2])) {
        seen.add(seg[2]);
        dirs.push({ dir: seg[2], rel: seg.slice(3).join('/') });
      }
    }
  };
  Object.values(data?.sceneConfig || {}).forEach((scene) => {
    addUrl(scene?.modelLinkUrl);
    addUrl(scene?.hdrPic);
    Object.values(scene?.eventList || {}).forEach((event) => {
      addUrl(event?.seniorContent?.audioUrl);
      addUrl(event?.audioContent?.url);
    });
  });
  return dirs;
}

/** 行 -> 卡片元信息 */
function toMeta(row) {
  return {
    id: row.id,
    name: row.name,
    desc: row.desc,
    ownerId: row.owner_id,
    isFeatured: !!row.is_featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...countScenesEvents(row.data)
  };
}

// ============ 公开接口（免登录）============

/**
 * GET /api/workspaces/featured -> { featured: [...] }
 * 管理员标记为「内置展示」的项目，所有访客可见。
 */
router.get('/featured', (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, desc, data, is_featured, created_at, updated_at
       FROM workspaces WHERE is_featured = 1 ORDER BY updated_at DESC`
    )
    .all();
  res.json({ featured: rows.map(toMeta) });
});

/**
 * GET /api/workspaces/public/:id -> { workspace: { ..., data } }
 * 游客预览内置项目：仅返回 is_featured = 1 的工作空间完整数据。
 */
router.get('/public/:id', (req, res) => {
  const row = db
    .prepare('SELECT * FROM workspaces WHERE id = ? AND is_featured = 1')
    .get(req.params.id);
  if (!row) return res.status(404).json({ message: '项目不存在或未公开' });
  res.json({
    workspace: {
      id: row.id,
      name: row.name,
      desc: row.desc,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      data: parseData(row.data)
    }
  });
});

// ============ 登录接口 ============

router.use(authRequired);

/**
 * GET /api/workspaces/admin  （仅管理员）
 * 返回所有用户的项目，含作者信息、项目引用的资源目录、发布链接与发布产物目录。
 * -> { workspaces: [...] }
 */
router.get('/admin', adminRequired, (req, res) => {
  const rows = db
    .prepare(
      `SELECT w.*, u.username AS owner_username
       FROM workspaces w JOIN users u ON u.id = w.owner_id
       ORDER BY w.updated_at DESC`
    )
    .all();
  const pubs = db
    .prepare('SELECT workspace_id, slug, version, published_at AS publishedAt FROM published')
    .all();
  const pubMap = new Map(pubs.map((p) => [p.workspace_id, p]));

  const projects = rows.map((row) => {
    const data = parseData(row.data);
    const resources = collectResourceDirs(data).map(({ dir, rel }) => {
      const info = dirInfo(path.join(UPLOAD_DIR, dir));
      return {
        dir,
        file: rel,
        url: `/uploads/${dir}/${rel}`,
        ...(info || { size: 0, fileCount: 0, files: [] })
      };
    });
    const pub = pubMap.get(row.id);
    const { sceneCount, eventCount } = countScenesEvents(row.data);
    return {
      id: row.id,
      name: row.name,
      desc: row.desc,
      ownerId: row.owner_id,
      ownerUsername: row.owner_username,
      isFeatured: !!row.is_featured,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      sceneCount,
      eventCount,
      resources,
      resourcesTotalSize: resources.reduce((s, r) => s + (r.size || 0), 0),
      published: pub
        ? {
            slug: pub.slug,
            url: `/pub/${pub.slug}/`,
            version: pub.version,
            publishedAt: pub.publishedAt,
            dir: pub.slug,
            ...dirInfo(path.join(PUBLISHED_DIR, pub.slug))
          }
        : null
    };
  });

  res.json({ projects });
});

/**
 * GET /api/workspaces -> { workspaces: [...] }
 * 当前用户的工作空间列表（不含 data，仅元信息）
 */
router.get('/', (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, desc, data, is_featured, created_at AS createdAt, updated_at AS updatedAt
       FROM workspaces WHERE owner_id = ? ORDER BY updated_at DESC`
    )
    .all(req.user.id);
  res.json({ workspaces: rows.map(toMeta) });
});

/**
 * POST /api/workspaces  { name, desc }
 * 创建空白工作空间 -> { workspace }
 */
router.post('/', (req, res) => {
  const { name, desc } = req.body || {};
  const wsName = (name || '').trim() || '未命名空间';
  const id = randomUUID();
  db.prepare(
    'INSERT INTO workspaces (id, owner_id, name, desc, data) VALUES (?, ?, ?, ?, ?)'
  ).run(id, req.user.id, wsName, (desc || '').trim(), '{}');
  const row = db
    .prepare(
      `SELECT id, name, desc, data, is_featured, created_at AS createdAt, updated_at AS updatedAt
       FROM workspaces WHERE id = ?`
    )
    .get(id);
  res.json({ workspace: toMeta(row) });
});

/** 工作空间修改 / 删除权限：仅限本人。
 * 说明：项目内容（配置 / 模型 / 保存）只允许作者本人编辑；
 * 管理员仍可管理「内置展示」状态（POST /:id/feature）与用户，但无权改他人项目内容。 */
function findOwned(req, res) {
  const row = db
    .prepare('SELECT * FROM workspaces WHERE id = ? AND owner_id = ?')
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ message: '工作空间不存在' });
  return row;
}

/** 工作空间读取权限：作者本人可读；管理员可读任意项目（仅用于后台预览只读，不能编辑）。 */
function findReadable(req, res) {
  const row = req.user?.isAdmin
    ? db.prepare('SELECT * FROM workspaces WHERE id = ?').get(req.params.id)
    : db.prepare('SELECT * FROM workspaces WHERE id = ? AND owner_id = ?').get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ message: '工作空间不存在' });
  return row;
}

/**
 * GET /api/workspaces/:id -> { workspace: { ..., data } }
 * 作者本人可读；管理员可读任意项目（后台预览），但编辑 / 删除仍仅限作者。
 */
router.get('/:id', (req, res) => {
  const row = findReadable(req, res);
  if (!row) return;
  res.json({
    workspace: {
      id: row.id,
      name: row.name,
      desc: row.desc,
      ownerId: row.owner_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isFeatured: !!row.is_featured,
      data: parseData(row.data)
    }
  });
});

/**
 * PUT /api/workspaces/:id  { name?, desc?, data? }
 * 更新工作空间（云存储场景配置）
 */
router.put('/:id', (req, res) => {
  const row = findOwned(req, res);
  if (!row) return;

  const { name, desc, data } = req.body || {};
  const nextName = typeof name === 'string' ? name.trim() : row.name;
  const nextDesc = typeof desc === 'string' ? desc.trim() : row.desc;
  const nextData = data !== undefined ? JSON.stringify(data) : row.data;

  db.prepare(
    `UPDATE workspaces SET name = ?, desc = ?, data = ?,
       updated_at = datetime('now') WHERE id = ?`
  ).run(nextName, nextDesc, nextData, row.id);

  const updated = db
    .prepare(
      `SELECT id, name, desc, data, is_featured, created_at AS createdAt, updated_at AS updatedAt
       FROM workspaces WHERE id = ?`
    )
    .get(row.id);
  res.json({ workspace: toMeta(updated) });
});

/**
 * POST /api/workspaces/:id/feature  { featured: bool }
 * 设为 / 取消「内置展示」（仅管理员）。
 * 内置项目会出现在首页，所有人可预览。
 */
router.post('/:id/feature', adminRequired, (req, res) => {
  const row = db.prepare('SELECT id FROM workspaces WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ message: '工作空间不存在' });
  const featured = req.body?.featured ? 1 : 0;
  db.prepare('UPDATE workspaces SET is_featured = ? WHERE id = ?').run(featured, row.id);
  res.json({ isFeatured: !!featured });
});

/**
 * DELETE /api/workspaces/:id
 */
router.delete('/:id', (req, res) => {
  const row = findOwned(req, res);
  if (!row) return;
  db.prepare('DELETE FROM workspaces WHERE id = ?').run(row.id);
  res.json({ ok: true });
});

export default router;
