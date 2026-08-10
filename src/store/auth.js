import { defineStore } from 'pinia';
import { authApi } from '@/api/auth';
import { getToken, setToken } from '@/api/http';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: getToken(),
    ready: false
  }),

  getters: {
    isLoggedIn: (state) => !!state.user,
    isAdmin: (state) => !!state.user?.isAdmin
  },

  actions: {
    applySession({ token, user }) {
      this.token = token;
      this.user = user;
      setToken(token);
    },

    async login(username, password) {
      const data = await authApi.login(username, password);
      this.applySession(data);
    },

    async register(username, password) {
      const data = await authApi.register(username, password);
      this.applySession(data);
    },

    /**
     * 应用启动时恢复登录态（token 存在则拉取用户信息）
     */
    async restore() {
      this.ready = false;
      if (this.token) {
        try {
          const { user } = await authApi.me();
          this.user = user;
        } catch {
          this.logout();
        }
      }
      this.ready = true;
    },

    logout() {
      this.user = null;
      this.token = '';
      setToken('');
    }
  }
});
