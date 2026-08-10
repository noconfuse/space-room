import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuthStore } from '@/store/auth';
import './styles/global.scss';

const app = createApp(App);
app.use(createPinia());
app.use(router);

// 启动时恢复登录态
useAuthStore().restore();

app.mount('#app');