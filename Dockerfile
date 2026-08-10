# ========== 构建阶段：编译前端 ==========
FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm run build:publish

# ========== 运行阶段：API + 前端静态 + 上传/发布产物 ==========
FROM node:20-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
# better-sqlite3 是 native 模块,需要预构建/编译工具链
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/publish-dist ./publish-dist
COPY server ./server
EXPOSE 3001
CMD ["node", "server/index.js"]
