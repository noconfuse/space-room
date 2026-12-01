# SpaceRoam 空间漫游

> 把三维模型变成可走进、可讲解、可交付的第一人称沉浸式漫游空间。

上传 GLB / GLTF 模型，在浏览器里配置环境、灯光与视角，给模型挂上交互事件，一键发布即可得到一条免登录、可分享的链接——访客点开就能第一人称走进模型。

在线体验：[sm.deerblock.cn](https://sm.deerblock.cn)

## 功能特性

- **上传即用** — `.glb` / `.gltf` 单文件或 `.zip` 压缩包（自动解压定位入口），单文件上限 200MB
- **场景编排** — 环境贴图（HDR）、灯光、初始视角与色调；内置自动地面与自由飞行
- **事件交互** — 节点 / 点两类事件主体，支持弹窗、跳转、问答、音频（3D 音频随距离衰减）
- **沉浸漫游** — PC 点击移动，移动端双摇杆，横屏体验更佳
- **一键发布** — 生成自包含静态产物（含 SEO / OG / JSON-LD），链接即作品，可整体搬到任意静态服务器或 CDN
- **用户与后台** — JWT 登录、工作空间云存储、管理员用户与项目管理、一次性密码重置
- **内置展示** — 管理员可将作品设为内置，首页免登录浏览示例

## 技术栈

Vue 3 · Vue Router · Pinia · Three.js · Vite（前端）；Node.js · Express · better-sqlite3 · JWT · multer（后端）。Docker Compose 一键部署。

## 快速开始

```bash
npm install

npm run dev:all   # 同时启动前端（5173）与后端 API（3001）
```

打开 http://localhost:5173。也可分开运行：`npm run server`、`npm run dev`。

### Docker 部署

```bash
cp .env.example .env        # 修改 JWT_SECRET 为随机长字符串
docker compose up -d --build
```

访问 `http://localhost:3001`（API 与前端由同一容器提供）。数据持久化在宿主机 `./data/{db,uploads,published}/`。

### 环境变量

| 变量 | 说明 |
| --- | --- |
| `PORT` | 服务端口，默认 `3001` |
| `JWT_SECRET` | JWT 密钥，生产环境必须改为随机长字符串 |
| `ADMIN_USERNAME` | 管理员用户名，逗号分隔可配多个 |
| `DATA_DIR` / `UPLOAD_DIR` / `PUBLISHED_DIR` | 数据库 / 上传 / 发布产物目录 |

> 上传上限：模型 200MB、HDR 50MB、音频 30MB。若在 Nginx 后部署，需调大 `client_max_body_size`，否则大文件上传返回 413。

## 许可证

[MIT](./LICENSE) © 2026 noconfuse
