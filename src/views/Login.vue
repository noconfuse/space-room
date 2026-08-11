<template>
  <div class="login-page">
    <div class="bg-glow" aria-hidden="true"></div>

    <div class="card">
      <router-link to="/" class="brand">
        <span class="brand-mark">SpaceRoam</span>
        <span class="brand-divider"></span>
        <span class="brand-name">空间漫游</span>
      </router-link>

      <div class="tabs">
        <button
          :class="['tab', { active: mode === 'login' }]"
          @click="switchMode('login')"
        >
          登录
        </button>
        <button
          :class="['tab', { active: mode === 'register' }]"
          @click="switchMode('register')"
        >
          注册
        </button>
      </div>

      <form class="form" @submit.prevent="submit">
        <label class="field">
          <span class="field-label">用户名</span>
          <input
            v-model.trim="username"
            class="input"
            type="text"
            placeholder="请输入用户名"
            autocomplete="username"
          />
        </label>

        <label class="field">
          <span class="field-label">密码</span>
          <input
            v-model="password"
            class="input"
            type="password"
            :placeholder="mode === 'register' ? '至少 8 位，含字母与数字' : '请输入密码'"
            :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
          />
        </label>

        <label v-if="mode === 'register'" class="field">
          <span class="field-label">确认密码</span>
          <input
            v-model="confirm"
            class="input"
            type="password"
            placeholder="再次输入密码"
            autocomplete="new-password"
          />
        </label>

        <p v-if="error" class="error">{{ error }}</p>

        <button class="submit" type="submit" :disabled="loading">
          {{ loading ? '请稍候…' : mode === 'login' ? '登录' : '注册并登录' }}
        </button>
      </form>

      <p class="hint">
        {{ mode === 'login' ? '还没有账号？' : '已有账号？' }}
        <a class="switch-link" @click="switchMode(mode === 'login' ? 'register' : 'login')">
          {{ mode === 'login' ? '立即注册' : '去登录' }}
        </a>
      </p>
      <p v-if="mode === 'login'" class="hint">
        忘记密码？
        <a class="switch-link" @click="qrVisible = !qrVisible">扫码联系管理员</a>
      </p>
      <transition name="fade">
        <div v-if="mode === 'login' && qrVisible" class="qr-panel">
          <img :src="'/static/wechat-qr.png'" alt="管理员微信二维码" />
          <p>扫码添加管理员微信<br />重置密码 · 合作咨询</p>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/store/auth';
import { passwordError } from '@/utils/password';

const mode = ref('login');
const username = ref('');
const password = ref('');
const confirm = ref('');
const loading = ref(false);
const error = ref('');
const qrVisible = ref(false);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const switchMode = (m) => {
  mode.value = m;
  error.value = '';
  confirm.value = '';
};

const submit = async () => {
  if (!username.value) {
    error.value = '请输入用户名';
    return;
  }
  if (!password.value) {
    error.value = '请输入密码';
    return;
  }
  if (mode.value === 'register') {
    const msg = passwordError(password.value);
    if (msg) {
      error.value = msg;
      return;
    }
    if (password.value !== confirm.value) {
      error.value = '两次输入的密码不一致';
      return;
    }
  }
  loading.value = true;
  error.value = '';
  try {
    if (mode.value === 'login') {
      await authStore.login(username.value, password.value);
    } else {
      await authStore.register(username.value, password.value);
    }
    router.replace(route.query.redirect || '/');
  } catch (e) {
    error.value = e.message || '操作失败，请重试';
  } finally {
    loading.value = false;
  }
};
</script>

<style lang="scss" scoped>
.login-page {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(ellipse at 20% 0%, rgba(34, 211, 238, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 30%, rgba(73, 72, 255, 0.1) 0%, transparent 50%),
    #050816;
  color: #e6edf7;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.bg-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.card {
  position: relative;
  width: 400px;
  max-width: calc(100vw - 48px);
  padding: 36px 36px 28px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(13, 19, 36, 0.72);
  backdrop-filter: blur(16px);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
}

.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 13px;
  color: #fff;
  text-decoration: none;
  margin-bottom: 30px;
}

.brand-mark {
  font-weight: 600;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-divider {
  width: 1px;
  height: 12px;
  background: rgba(255, 255, 255, 0.2);
}

.brand-name {
  color: rgba(230, 237, 247, 0.6);
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  padding: 4px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
}

.tab {
  flex: 1;
  padding: 8px 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: rgba(230, 237, 247, 0.55);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;

  &.active {
    background: rgba(34, 211, 238, 0.14);
    color: #22d3ee;
    font-weight: 500;
  }
}

.form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 12px;
  color: rgba(230, 237, 247, 0.6);
}

.input {
  height: 40px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: #e6edf7;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.15s;

  &::placeholder {
    color: rgba(230, 237, 247, 0.3);
  }

  &:focus {
    border-color: rgba(34, 211, 238, 0.6);
  }
}

.error {
  font-size: 12px;
  color: #f87171;
}

.submit {
  height: 42px;
  margin-top: 4px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: opacity 0.15s;

  &:hover { opacity: 0.88; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
}

.hint {
  margin-top: 20px;
  text-align: center;
  font-size: 12px;
  color: rgba(230, 237, 247, 0.45);
}

.qr-panel {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  text-align: center;

  img {
    width: 132px;
    height: 132px;
    border-radius: 6px;
    display: block;
    margin: 0 auto;
  }

  p {
    margin-top: 10px;
    font-size: 12px;
    line-height: 1.6;
    color: rgba(230, 237, 247, 0.55);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.switch-link {
  color: #22d3ee;
  cursor: pointer;

  &:hover { text-decoration: underline; }
}
</style>
