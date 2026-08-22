# SpaceRoam 空间漫游

面向城市、工厂等三维模型的第一人称沉浸式漫游空间：配置生成、事件绑定、发布部署。

## 部署（Docker，生产）

```bash
# 1. 配置环境变量（PORT / JWT_SECRET / ADMIN_USERNAME）
#    JWT_SECRET 务必改为随机长字符串，ADMIN_USERNAME 为可管理「内置展示」的管理员账号
cp .env.example .env

# 2. 构建并启动
docker compose up -d --build
```

- 访问 `http://localhost:<PORT>`（默认 3001），API 与前端静态资源由同一容器提供
- 数据持久化：SQLite 数据库、模型上传、发布产物分别挂载在宿主机 `./data/{db,uploads,published}/`
- 常用命令：`docker compose logs -f` 查看日志，`docker compose down` 停止
- 前端产物在 Dockerfile 构建阶段生成（`npm run build` + `npm run build:publish`），无需本地构建

> **上传大小限制**：模型 200MB、HDR 50MB、音频 30MB（前后端一致）。
> 若在 Nginx 等反向代理后部署，需把 `client_max_body_size` 调大（默认仅 1MB，会导致大文件上传返回 413 Request Entity Too Large），例如 `client_max_body_size 300m;`。

## 本地开发

```bash
npm install

# 启动后端 API（端口 3001）
npm run server

# 启动前端（端口 5173）
npm run dev

# 或一键同时启动前后端
npm run dev:all
```

打开 http://localhost:5173

> 保持 SPA 架构，未使用 SSR：编辑器/预览为登录后的重交互页面，SSR 无 SEO 收益。

## 路由

- `/` — 作品首页（示例作品 + 我的工作空间）
- `/login` — 登录 / 注册
- `/editor/:id` — 场景编辑器（`demo_` 前缀为示例，可免登录；其余为云端工作空间，需登录）
- `/preview/:id` — 第一人称预览
- `/about` — 项目介绍
- `/pub/<slug>/` — 已发布作品的公开访问链接（免登录，独立静态产物）

## 后端

`server/` 目录，Express + SQLite。数据目录由 `DATA_DIR` 控制：本地开发默认 `server/data/spaceroam.db`，Docker 部署时挂载到 `./data/db`。

| 接口 | 说明 |
| --- | --- |
| `GET /api/health` | 健康检查 |
| `POST /api/auth/register` | 注册，返回 JWT |
| `POST /api/auth/login` | 登录，返回 JWT |
| `GET /api/auth/me` | 当前用户（需鉴权） |
| `GET /api/workspaces` | 我的工作空间列表（需鉴权） |
| `POST /api/workspaces` | 新建空白工作空间（需鉴权） |
| `GET /api/workspaces/:id` | 工作空间详情 + 配置数据（需鉴权） |
| `PUT /api/workspaces/:id` | 保存配置数据到云端（需鉴权） |
| `DELETE /api/workspaces/:id` | 删除工作空间（需鉴权） |
| `POST /api/upload/model` | 上传模型（.glb/.gltf 或 .zip，需鉴权） |
| `POST /api/upload/hdr` | 上传环境贴图（.hdr，需鉴权） |
| `POST /api/upload/audio` | 上传音频事件源（.mp3/.wav/.ogg，需鉴权） |
| `POST /api/workspaces/:id/publish` | 发布 / 重新发布到 `/pub/<slug>/`（需鉴权） |
| `GET /api/workspaces/:id/publish` | 查询发布状态（需鉴权） |
| `DELETE /api/workspaces/:id/publish` | 下线已发布作品（需鉴权） |
| `POST /api/workspaces/:id/publish/restore` | 线上版本恢复到本地草稿（需鉴权） |
| `GET /api/public/:slug` | 按 slug 取发布快照（公开） |

鉴权：`Authorization: Bearer <token>`，JWT 有效期 7 天。密钥通过环境变量 `JWT_SECRET` 配置。

开发环境前端通过 Vite 代理将 `/api` 转发到 `http://localhost:3001`。

## 目录

```
server/         后端 Express 服务
src/
├── views/      首页 / 登录 / 编辑器 / 预览 / 关于
├── components/ 场景属性、事件列表、事件编辑
├── three/      Three.js 引擎（与 Vue 解耦）
├── store/      Pinia 状态（场景 + 认证）
├── api/        HTTP 客户端与接口封装
└── router/
data/           Docker 部署时的持久化数据（db / uploads / published）
```

## 自定义示例场景

将 `.glb` 文件放入 `public/static/`，然后在 `src/data/demo.js` 中新增条目即可在首页「示例」中展示。
