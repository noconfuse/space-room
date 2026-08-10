// 最先加载 .env（本地运行时 process.env 才有值；docker 场景由 compose 注入，此行为空但无害）
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import workspaceRoutes from './routes/workspaces.js';
import uploadRoutes, { UPLOAD_DIR } from './routes/upload.js';
import publishRoutes, { PUBLISHED_DIR } from './routes/publish.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '20mb' }));

// 模型上传目录静态服务：/uploads/<id>/... 长期可访问
app.use('/uploads', express.static(UPLOAD_DIR));
// 已发布作品产物静态服务：/pub/<slug>/... 公开可访问
app.use('/pub', express.static(PUBLISHED_DIR));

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

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`SpaceRoam API 已启动: http://localhost:${PORT}`);
});
