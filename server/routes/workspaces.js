import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import db from '../db.js';
import { authRequired, adminRequired } from '../middleware/auth.js';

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

/** 工作空间读取 / 修改权限：仅限本人。
 * 说明：项目内容（配置 / 模型 / 保存）只允许作者本人编辑；
 * 管理员仍可管理「内置展示」状态（POST /:id/feature）与用户，但无权改他人项目内容。 */
function findOwned(req, res) {
  const row = db
    .prepare('SELECT * FROM workspaces WHERE id = ? AND owner_id = ?')
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ message: '工作空间不存在' });
  return row;
}

/**
 * GET /api/workspaces/:id -> { workspace: { ..., data } }
 */
router.get('/:id', (req, res) => {
  const row = findOwned(req, res);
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
