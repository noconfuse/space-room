# ========== 构建阶段：编译前端 ==========
FROM node:20-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm run build:publish

# ========== 运行阶段：API + 前端静态 + 上传/发布产物 ==========
FROM node:20-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY --from=build /app/publish-dist ./publish-dist
COPY server ./server
EXPOSE 3001
CMD ["node", "server/index.js"]
