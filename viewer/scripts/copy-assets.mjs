import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 发布 viewer 构建后，把随包分发的静态资源复制进 publish-dist：
// - draco 解码器（loaders.js 使用相对路径 ./draco/）
// - 事件交互图标（SceneEngine 使用相对路径 ./static/）
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..', '..'); // 项目根（viewer/scripts/ 上两级）
const dest = path.join(root, 'publish-dist');

fs.cpSync(path.join(root, 'public/draco'), path.join(dest, 'draco'), {
  recursive: true
});
fs.mkdirSync(path.join(dest, 'static'), { recursive: true });
fs.copyFileSync(path.join(root, 'public/static/info.png'), path.join(dest, 'static/info.png'));
fs.copyFileSync(path.join(root, 'public/static/more.png'), path.join(dest, 'static/more.png'));

// 入口 html 重命名为 index.html：保证 /pub/<slug>/ 目录默认打开，任意静态服务器零配置可用
const htmlEntry = path.join(dest, 'publish.html');
const htmlIndex = path.join(dest, 'index.html');
if (fs.existsSync(htmlEntry)) {
  fs.renameSync(htmlEntry, htmlIndex);
}

console.log('draco 解码器与事件图标已复制到 publish-dist');
