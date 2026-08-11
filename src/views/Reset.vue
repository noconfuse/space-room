<template>
  <div class="reset-page">
    <div class="bg-glow" aria-hidden="true"></div>

    <div class="card">
      <router-link to="/" class="brand">
        <span class="brand-mark">SpaceRoam</span>
        <span class="brand-divider"></span>
        <span class="brand-name">空间漫游</span>
      </router-link>

      <template v-if="!token">
        <div class="title">重置链接无效</div>
        <p class="desc">链接缺少重置凭证，请联系管理员重新获取。</p>
        <router-link to="/login" class="submit">返回登录</router-link>
      </template>

      <template v-else-if="done">
        <div class="title">密码已重置</div>
        <p class="desc">请使用新密码登录。</p>
        <router-link to="/login" class="submit">去登录</router-link>
      </template>

      <template v-else>
        <div class="title">设置新密码</div>
        <p class="desc">该链接由管理员生成，仅可使用一次。</p>

        <form class="form" @submit.prevent="submit">
          <label class="field">
            <span class="field-label">新密码</span>
            <input
              v-model="password"
              class="input"
              type="password"
              placeholder="至少 8 位，含字母与数字"
              autocomplete="new-password"
            />
          </label>

          <label class="field">
            <span class="field-label">确认新密码</span>
            <input
              v-model="confirm"
              class="input"
              type="password"
              placeholder="再次输入新密码"
              autocomplete="new-password"
            />
          </label>

          <p v-if="error" class="error">{{ error }}</p>

          <button class="submit" type="submit" :disabled="loading">
            {{ loading ? '提交中…' : '重置密码' }}
          </button>
        </form>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { authApi } from '@/api/auth';
import { passwordError } from '@/utils/password';

const route = useRoute();
const token = ref(String(route.query.token || ''));
const password = ref('');
const confirm = ref('');
const loading = ref(false);
const error = ref('');
const done = ref(false);

const submit = async () => {
  if (!password.value) {
    error.value = '请输入新密码';
    return;
  }
  const msg = passwordError(password.value);
  if (msg) {
    error.value = msg;
    return;
  }
  if (password.value !== confirm.value) {
    error.value = '两次输入的密码不一致';
    return;
  }
  loading.value = true;
  error.value = '';
  try {
    await authApi.resetPassword(token.value, password.value);
    done.value = true;
  } catch (e) {
    error.value = e.message || '重置失败，请重试';
  } finally {
    loading.value = false;
  }
};
</script>

<style lang="scss" scoped>
.reset-page {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(34, 211, 238, 0.12) 0%, transparent 60%),
    #050816;
}

.bg-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 80% 20%, rgba(73, 72, 255, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at 20% 80%, rgba(34, 211, 238, 0.06) 0%, transparent 50%);
}

.card {
  position: relative;
  width: 380px;
  max-width: calc(100vw - 48px);
  padding: 36px 32px 28px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(15, 22, 41, 0.8);
  backdrop-filter: blur(14px);
  color: #e6edf7;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: #fff;
  text-decoration: none;
  margin-bottom: 28px;
}

.brand-mark {
  font-weight: 600;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  -webkit-background-clip: text;
  background-clip: text;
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

.title {
  font-size: 18px;
  font-weight: 500;
  color: #f4f7fb;
  margin-bottom: 8px;
}

.desc {
  font-size: 13px;
  line-height: 1.6;
  color: rgba(230, 237, 247, 0.5);
  margin: 0 0 20px;
}

.form {
  display: flex;
  flex-direction: column;
}

.field {
  display: block;
  margin-bottom: 14px;

  .field-label {
    display: block;
    font-size: 12px;
    color: rgba(230, 237, 247, 0.6);
    margin-bottom: 6px;
  }
}

.input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  color: #e6edf7;
  background: rgba(255, 255, 255, 0.04);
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
  margin: 0 0 12px;
}

.submit {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 11px 0;
  border: none;
  border-radius: 8px;
  background: #22d3ee;
  color: #050816;
  font-size: 14px;
  font-weight: 500;
  font-family: inherit;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s;
  margin-top: 4px;

  &:hover {
    background: #67e8f9;
    box-shadow: 0 8px 24px rgba(34, 211, 238, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}
</style>
