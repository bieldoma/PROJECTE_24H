import { defineStore } from 'pinia';
import { apiFetch } from '../services/api.js';

export const useAdminsStore = defineStore('admins', {
  state() {
    return {
      admins: [],
      loading: false,
      error: '',
    };
  },

  actions: {
    async fetchAdmins() {
      this.loading = true;
      this.error = '';

      try {
        this.admins = (await apiFetch('/admins')) ?? [];
      } catch (error) {
        this.error = error.message;
        this.admins = [];
      } finally {
        this.loading = false;
      }
    },

    async createAdmin(email, password) {
      this.error = '';

      try {
        await apiFetch('/admins', {
          method: 'POST',
          body: { email, password },
        });
        await this.fetchAdmins();
      } catch (error) {
        this.error = error.message;
      }
    },

    async deleteAdmin(userId) {
      this.error = '';

      try {
        await apiFetch(`/admins/${encodeURIComponent(userId)}`, { method: 'DELETE' });
        await this.fetchAdmins();
      } catch (error) {
        this.error = error.message;
      }
    },
  },
});
