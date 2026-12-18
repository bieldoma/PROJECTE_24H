import { defineStore } from 'pinia';
import { apiFetch, EMAIL_STORAGE_KEY, TOKEN_STORAGE_KEY } from '../services/api.js';

function readStoredSession() {
  return {
    token: localStorage.getItem(TOKEN_STORAGE_KEY) ?? '',
    email: localStorage.getItem(EMAIL_STORAGE_KEY) ?? '',
  };
}

export const useAuthStore = defineStore('auth', {
  state: readStoredSession,

  getters: {
    isAdmin(state) {
      return state.token !== '';
    },
  },

  actions: {
    saveSession() {
      if (this.token === '') {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(EMAIL_STORAGE_KEY);
        return;
      }
      localStorage.setItem(TOKEN_STORAGE_KEY, this.token);
      localStorage.setItem(EMAIL_STORAGE_KEY, this.email);
    },

    async register(email, password) {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        body: { email, password },
      });
      this.token = response.token;
      this.email = email;
      this.saveSession();
    },

    async login(email, password) {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      this.token = response.token;
      this.email = email;
      this.saveSession();
    },

    async fetchMe() {
      const response = await apiFetch('/auth/me');
      this.email = response.email;
      this.saveSession();
    },

    logout() {
      this.token = '';
      this.email = '';
      this.saveSession();
    },
  },
});
