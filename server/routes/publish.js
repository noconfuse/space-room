import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from '../db.js';
import { authRequired } from '../middleware/auth.js';
import { UPLOAD_DIR } from './upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// 发布产物目录可通过 PUBLISHED_DIR 覆盖（docker 部署时挂载持久卷）；默认 server/published
export const PUBLISHED_DIR = process.env.PUBLISHED_DIR || path.join(__dirname, '..', 'published');
fs.mkdirSync(PUBLISHED_DIR, { recursive: true });
// 独立 viewer 前端包（npm run build:publish 产物，index.html + assets + draco + static）
export const PUBLISH_DIST_DIR =
  process.env.PUBLISH_DIST_DIR || path.join(__dirname, '..', '..', 'publish-dist');

const router = Router();

const SLUG_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const genSlug = () => {
  const bytes = randomUUID().replace(/-/g, '');
  let slug = '';
  for (let i = 0; i < 8; i++) {
    slug += SLUG_CHARS[bytes.charCodeAt(i) % SLUG_CHARS.length];
  }
  return slug;
};

const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

/**
 * 向发布产物 index.html 注入 SEO / GEO 元信息：
 * - <title> / meta description（项目名 + 描述）
 * - canonical / Open Graph / Twitter Card（社交分享 & 引荐引擎预览）
 * - JSON-LD 结构化数据（CreativeWork，供搜索引擎与 AI 引擎抽取实体）
 * 产物是静态 HTML，爬虫与 AI 引擎无需执行 JS 即可读到内容。
 */
function injectWorkSeo(html, { name, description, slug, origin }) {
  const title = (name || '').trim() || '空间漫游作品';
  const desc =
    (description || '').trim() || `${title} —— 三维空间第一人称沉浸式漫游作品。`;
  const url = `${origin}/pub/${slug}/`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: title,
    description: desc,
    url,
    inLanguage: 'zh-CN',
    isAccessibleForFree: true,
    publisher: { '@type': 'Organization', name: 'SpaceRoam' }
  };
  const tags = `
    <title>${escapeHtml(title)} · SpaceRoam 空间漫游</title>
    <meta name="description" content="${escapeHtml(desc)}" />
    <meta name="robots" content="index,follow" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="SpaceRoam 空间漫游" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(desc)}" />
    <meta property="og:url" content="${url}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(desc)}" />
    <script type="application/ld+json">${JSON.stringify(ld)}</script>
  `;
  // 去掉旧的 <title>，再在 </head> 前注入
  return html.replace(/<title>[\s\S]*?<\/title>/, '').replace('</head>', tags + '\n  </head>');
}

/** 生成未被占用的公开链接标识 */
function uniqueSlug() {
  let slug = genSlug();
  while (db.prepare('SELECT 1 FROM published WHERE slug = ?').get(slug)) {
    slug = genSlug();
  }
  return slug;
}

/**
 * 发布 / 重新发布工作空间：
 * 1. 复制快照引用的模型目录（uploads/<id>/）到 published/<slug>/<id>/，形成不可变产物
 * 2. 配置中的模型 URL 改写为 /pub/<slug>/...，与草稿目录隔离
 * 3. 单版本覆盖：同 workspace 沿用同一 slug，version +1，分享链接不变
 */
router.post('/workspaces/:id/publish', authRequired, (req, res) => {
  const row = db
    .prepare('SELECT * FROM workspaces WHERE id = ? AND owner_id = ?')
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ message: '工作空间不存在' });

  const data = JSON.parse(row.data || '{}');
  const sceneConfig = data.sceneConfig || {};

  // 收集引用的模型 / 环境贴图 / 音频上传目录（/uploads/<id>/...）
  const modelDirs = new Set();
  const collectDir = (u) => {
    if (typeof u === 'string' && u.startsWith('/uploads/')) {
      const seg = u.split('/');
      if (seg.length >= 3) modelDirs.add(seg[2]);
    }
  };
  Object.values(sceneConfig).forEach((scene) => {
    collectDir(scene?.modelLinkUrl);
    collectDir(scene?.hdrPic);
    Object.values(scene?.eventList || {}).forEach((event) => {
      collectDir(event?.seniorContent?.audioUrl);
      collectDir(event?.audioContent?.url);
    });
  });

  // slug 沿用已有发布记录，首次发布生成新的
  const rec = db
    .prepare('SELECT slug, version FROM published WHERE workspace_id = ?')
    .get(row.id);
  const slug = rec?.slug || uniqueSlug();

  // 复制模型到发布目录（整目录复制，保留 gltf 相对资源结构）
  const pubDir = path.join(PUBLISHED_DIR, slug);
  fs.rmSync(pubDir, { recursive: true, force: true });
  fs.mkdirSync(pubDir, { recursive: true });
  modelDirs.forEach((id) => {
    const src = path.join(UPLOAD_DIR, id);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(pubDir, id), { recursive: true });
    }
  });

  // 复制独立 viewer 包（index.html + assets + draco + static），
  // 使发布产物成为可整体搬运到任意静态服务器 / CDN 的自包含项目
  if (fs.existsSync(PUBLISH_DIST_DIR)) {
    fs.cpSync(PUBLISH_DIST_DIR, pubDir, { recursive: true });
  } else {
    console.warn(`[publish] 未找到 viewer 包（${PUBLISH_DIST_DIR}），发布产物将不包含前端入口`);
  }

  // 为发布产物注入 SEO meta（title / description / OG / JSON-LD），
  // 每个发布作品都是独立的可索引静态页面。
  const pubIndex = path.join(pubDir, 'index.html');
  if (fs.existsSync(pubIndex)) {
    const origin = `${req.protocol}://${req.get('host')}`;
    fs.writeFileSync(
      pubIndex,
      injectWorkSeo(fs.readFileSync(pubIndex, 'utf8'), {
        name: row.name,
        description: row.desc,
        slug,
        origin
      })
    );
  }

  // 写入 snapshot.json：模型 / 环境贴图 / 音频等上传资源改写为相对路径（./<id>/...），
  // 与 viewer 包放在同一目录，任意子路径部署均可直接加载
  const pkgSnapshot = JSON.parse(JSON.stringify(data));
  const rewriteRelative = (key) => {
    Object.values(pkgSnapshot.sceneConfig || {}).forEach((scene) => {
      const u = scene?.[key];
      if (typeof u === 'string' && u.startsWith('/uploads/')) {
        scene[key] = `./${u.slice('/uploads/'.length)}`;
      }
    });
  };
  rewriteRelative('modelLinkUrl');
  rewriteRelative('hdrPic');
  Object.values(pkgSnapshot.sceneConfig || {}).forEach((scene) => {
    Object.values(scene?.eventList || {}).forEach((event) => {
      // 兼容旧版问答音频地址（seniorContent.audioUrl）
      const a = event?.seniorContent?.audioUrl;
      if (typeof a === 'string' && a.startsWith('/uploads/')) {
        event.seniorContent.audioUrl = `./${a.slice('/uploads/'.length)}`;
      }
      // 3D 音频事件（audioContent.url）
      const au = event?.audioContent?.url;
      if (typeof au === 'string' && au.startsWith('/uploads/')) {
        event.audioContent.url = `./${au.slice('/uploads/'.length)}`;
      }
    });
  });
  fs.writeFileSync(
    path.join(pubDir, 'snapshot.json'),
    JSON.stringify(pkgSnapshot, null, 2)
  );

  // 深拷贝快照并改写模型 / 环境贴图 URL（数据库记录，供旧版 /p/:slug 与发布状态查询）
  const snapshot = JSON.parse(JSON.stringify(data));
  const rewriteUrl = (key) => {
    Object.values(snapshot.sceneConfig || {}).forEach((scene) => {
      const u = scene?.[key];
      if (typeof u === 'string' && u.startsWith('/uploads/')) {
        scene[key] = `/pub/${slug}/${u.slice('/uploads/'.length)}`;
      }
    });
  };
  rewriteUrl('modelLinkUrl');
  rewriteUrl('hdrPic');
  Object.values(snapshot.sceneConfig || {}).forEach((scene) => {
    Object.values(scene?.eventList || {}).forEach((event) => {
      const au = event?.audioContent?.url;
      if (typeof au === 'string' && au.startsWith('/uploads/')) {
        event.audioContent.url = `/pub/${slug}/${au.slice('/uploads/'.length)}`;
      }
    });
  });

  const version = (rec?.version || 0) + 1;
  db.prepare(
    `INSERT INTO published (workspace_id, slug, version, data, published_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(workspace_id) DO UPDATE SET
       data = excluded.data, version = excluded.version, published_at = excluded.published_at`
  ).run(row.id, slug, version, JSON.stringify(snapshot));

  res.json({ slug, version, url: `/pub/${slug}/` });
});

/** 查询当前发布状态（登录后） */
router.get('/workspaces/:id/publish', authRequired, (req, res) => {
  const row = db
    .prepare('SELECT id FROM workspaces WHERE id = ? AND owner_id = ?')
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ message: '工作空间不存在' });

  const rec = db
    .prepare(
      'SELECT slug, version, published_at AS publishedAt FROM published WHERE workspace_id = ?'
    )
    .get(req.params.id);
  if (!rec) return res.json({ published: false });
  res.json({ published: true, ...rec, url: `/pub/${rec.slug}/` });
});

// 同步查询的字段映射：publishedAt 已在 SELECT 里用别名提供

/**
 * 删除线上版本：移除 published 行 + 发布目录产物（/published/<slug>/）。
 * 模型 / 草稿数据不动，作者仍可继续编辑并重新发布。
 */
router.delete('/workspaces/:id/publish', authRequired, (req, res) => {
  const row = db
    .prepare('SELECT id FROM workspaces WHERE id = ? AND owner_id = ?')
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ message: '工作空间不存在' });

  const rec = db
    .prepare('SELECT slug FROM published WHERE workspace_id = ?')
    .get(req.params.id);
  if (!rec) return res.json({ deleted: false });

  // 先清掉磁盘上的发布产物（独立静态包 + 模型副本），再删 DB 行。
  // 顺序倒过来的话，万一 rm 失败，DB 里还残留 slug 但磁盘已没产物，会更尴尬。
  const pubDir = path.join(PUBLISHED_DIR, rec.slug);
  fs.rmSync(pubDir, { recursive: true, force: true });
  db.prepare('DELETE FROM published WHERE workspace_id = ?').run(req.params.id);
  res.json({ deleted: true });
});

/**
 * 把线上版本恢复到本地草稿：用 published.data 覆盖 workspaces.data，
 * URL 从 /pub/<slug>/<id>/... 重写回 /uploads/<id>/...，下次加载即可重新使用原上传资源。
 */
router.post('/workspaces/:id/publish/restore', authRequired, (req, res) => {
  const row = db
    .prepare('SELECT * FROM workspaces WHERE id = ? AND owner_id = ?')
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ message: '工作空间不存在' });

  const rec = db
    .prepare('SELECT slug, data FROM published WHERE workspace_id = ?')
    .get(req.params.id);
  if (!rec) return res.status(400).json({ message: '当前工作空间尚未发布' });

  const snapshot = JSON.parse(rec.data);
  const sceneConfig = snapshot.sceneConfig || {};
  // 还原发布时改写的 URL：/pub/<slug>/<id>/... → /uploads/<id>/...
  const rewriteBack = (key) => {
    Object.values(sceneConfig).forEach((scene) => {
      const u = scene?.[key];
      if (typeof u === 'string') {
        const prefix = `/pub/${rec.slug}/`;
        if (u.startsWith(prefix)) scene[key] = `/uploads/${u.slice(prefix.length)}`;
      }
    });
  };
  rewriteBack('modelLinkUrl');
  rewriteBack('hdrPic');
  Object.values(sceneConfig).forEach((scene) => {
    Object.values(scene?.eventList || {}).forEach((event) => {
      const a = event?.seniorContent?.audioUrl;
      const prefix = `/pub/${rec.slug}/`;
      if (typeof a === 'string' && a.startsWith(prefix)) {
        event.seniorContent.audioUrl = `/uploads/${a.slice(prefix.length)}`;
      }
      // 3D 音频事件（audioContent.url）同步还原
      const au = event?.audioContent?.url;
      if (typeof au === 'string' && au.startsWith(prefix)) {
        event.audioContent.url = `/uploads/${au.slice(prefix.length)}`;
      }
    });
  });

  db.prepare(
    `UPDATE workspaces SET data = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(JSON.stringify(snapshot), req.params.id);

  res.json({ restored: true });
});

/** 公开访问：按 slug 取发布快照（免登录） */
router.get('/public/:slug', (req, res) => {
  const rec = db
    .prepare(
      'SELECT slug, version, data, published_at AS publishedAt FROM published WHERE slug = ?'
    )
    .get(req.params.slug);
  if (!rec) return res.status(404).json({ message: '作品不存在或已下线' });
  res.json({
    slug: rec.slug,
    version: rec.version,
    publishedAt: rec.publishedAt,
    data: JSON.parse(rec.data)
  });
});

export default router;
