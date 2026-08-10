# SpaceRoam 空间漫游

面向城市、工厂等三维模型的第一人称沉浸式漫游空间：配置生成、事件绑定、发布部署。

## 启动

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

## 后端

`server/` 目录，Express + SQLite（`server/data/spaceroam.db`，自动创建）。

| 接口 | 说明 |
| --- | --- |
| `POST /api/auth/register` | 注册，返回 JWT |
| `POST /api/auth/login` | 登录，返回 JWT |
| `GET /api/auth/me` | 当前用户（需鉴权） |
| `GET /api/workspaces` | 我的工作空间列表（需鉴权） |
| `POST /api/workspaces` | 新建空白工作空间（需鉴权） |
| `GET /api/workspaces/:id` | 工作空间详情 + 配置数据（需鉴权） |
| `PUT /api/workspaces/:id` | 保存配置数据到云端（需鉴权） |
| `DELETE /api/workspaces/:id` | 删除工作空间（需鉴权） |

鉴权：`Authorization: Bearer <token>`，JWT 有效期 7 天。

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
```

## 自定义示例场景

将 `.glb` 文件放入 `public/static/`，然后在 `src/data/demo.js` 中新增条目即可在首页「示例」中展示。
