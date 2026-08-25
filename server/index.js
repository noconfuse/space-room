// 最先加载 .env（本地运行时 process.env 才有值；docker 场景由 compose 注入，此行为空但无害）
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import workspaceRoutes from './routes/workspaces.js';
import uploadRoutes, { UPLOAD_DIR } from './routes/upload.js';
import publishRoutes, { PUBLISHED_DIR } from './routes/publish.js';
import db from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '20mb' }));
// gzip/brotli 压缩：对 JSON/JS/CSS/文本类资源显著减小体积（GLB/PNG 等已压缩格式自动跳过）
app.use(compression());

// 模型上传目录静态服务：/uploads/<id>/... 长期可访问。
// 文件按 UUID 命名、不可变，可安全使用一年长缓存，重复打开场景不再重新下载。
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '365d', immutable: true }));
// 已发布作品产物静态服务：/pub/<slug>/... 公开可访问。
// 模型子目录 <id>/ 不可变；应用 JS/CSS 重发布会覆盖，故用较短缓存避免陈旧。
app.use('/pub', express.static(PUBLISHED_DIR, { maxAge: '1d' }));

// 前端构建产物（docker 构建时生成 dist/）；hash 路由无需 SPA 回退。
// 本地 dev 由 vite 承担，dist 不存在时自动跳过。
const distDir = process.env.DIST_DIR || path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api', publishRoutes);
app.use('/api/upload', uploadRoutes);

// ===== SEO / GEO：robots + sitemap + llms.txt（公开可访问） =====
const originOf = (req) => `${req.protocol}://${req.get('host')}`;

// 搜索引擎抓取规则
app.get('/robots.txt', (req, res) => {
  const origin = originOf(req);
  res
    .type('text/plain')
    .send(['User-agent: *', 'Allow: /', '', `Sitemap: ${origin}/sitemap.xml`].join('\n'));
});

/**
 * 站点地图：主页 + 所有已发布作品页面（/pub/<slug>/ 是真实静态路径，可被爬虫索引）。
 * 主应用是 hash 路由（#/...），各视图折叠在同一 URL 下，不适合列入 sitemap；
 * 已发布作品是独立静态页，是本站最具价值、最应被收录的页面。
 */
app.get('/sitemap.xml', (req, res) => {
  const origin = originOf(req);
  const slugs = db.prepare('SELECT slug FROM published').all();
  const urls = ['/', ...slugs.map((p) => `/pub/${p.slug}/`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urls.map((u) => `  <url><loc>${origin}${u}</loc></url>`).join('\n')}
</urlset>`;
  res.type('application/xml').send(xml);
});

/**
 * llms.txt：面向大语言模型 / 生成式搜索引擎的轻量站点索引（新兴 GEO 标准）。
 * 提供站点简介 + 内容入口，便于 AI 引擎抓取并引用本站信息。
 */
app.get('/llms.txt', (req, res) => {
  const origin = originOf(req);
  const slugs = db.prepare('SELECT slug FROM published').all();
  const lines = [
    '# SpaceRoam 空间漫游',
    '',
    '> SpaceRoam 空间漫游是一个三维空间第一人称沉浸式漫游作品平台。用户将城市、工厂等三维模型配置成可交付的漫游空间并发布分享。',
    '',
    '## 站点入口',
    `- 主页：${origin}/`, 
    ...slugs.map((p) => `- 作品：${origin}/pub/${p.slug}/`)
  ];
  res.type('text/plain').send(lines.join('\n'));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`SpaceRoam API 已启动: http://localhost:${PORT}`);
});
