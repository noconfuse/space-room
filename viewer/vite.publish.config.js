import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

// 独立发布 viewer 构建（本目录为构建根目录）：
// 产物为自包含静态包（index.html + assets），发布时随 snapshot.json、模型资源
// 一起复制到 /pub/<slug>/，可整体搬运到任意静态服务器 / CDN。
// base 用相对路径，保证任意子路径下资源都能正确加载。
// 共享代码（SceneEngine / SceneViewer / bus / 全局样式）通过 '@' 引用主应用 src。
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('../src', import.meta.url))
    }
  },
  // 不拷贝 public（demo 模型等与发布 viewer 无关）；
  // draco 解码器与事件图标由 scripts/copy-assets.mjs 在构建后单独复制进 publish-dist
  publicDir: false,
  base: './',
  build: {
    outDir: '../publish-dist',
    emptyOutDir: true,
    rollupOptions: {
      input: fileURLToPath(new URL('./publish.html', import.meta.url))
    }
  }
});
