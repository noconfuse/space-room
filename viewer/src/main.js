import { createApp } from 'vue';
import PublishViewer from './PublishViewer.vue';
import '@/styles/global.scss';

// 独立发布 viewer 入口：无路由 / Pinia / 登录态 / 后端 API 依赖，
// 只读取同目录下的 snapshot.json，完全自包含运行。
createApp(PublishViewer).mount('#app');
