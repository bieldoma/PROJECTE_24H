import { defineStore } from 'pinia';
import { apiFetch } from '../services/api.js';

export const useCompaniesStore = defineStore('companies', {
  state() {
    return {
      companies: [],
      currentCompany: null,
      companyDetail: null,
      loading: false,
      error: '',
    };
  },

  actions: {
    async fetchCompanies(query = '') {
      this.loading = true;
      this.error = '';

      try {
        const encodedQuery = encodeURIComponent(query);
        const response = await apiFetch(`/companies?q=${encodedQuery}`);
        this.companies = response ?? [];
      } catch (error) {
        this.error = error.message;
        this.companies = [];
      } finally {
        this.loading = false;
      }
    },

    async fetchCompany(companyId) {
      this.error = '';

      try {
        const encodedId = encodeURIComponent(companyId);
        this.currentCompany = await apiFetch(`/companies/${encodedId}`);
      } catch (error) {
        this.error = error.message;
        this.currentCompany = null;
      }
    },

    async fetchCompanyDetail(companyId) {
      this.error = '';

      try {
        const encodedId = encodeURIComponent(companyId);
        this.companyDetail = await apiFetch(`/companies/${encodedId}/detail`);
      } catch (error) {
        this.error = error.message;
        this.companyDetail = null;
      }
    },

    async createCompany(companyData) {
      return apiFetch('/companies', {
        method: 'POST',
        body: companyData,
      });
    },

    async updateCompany(companyId, companyData) {
      const encodedId = encodeURIComponent(companyId);
      return apiFetch(`/companies/${encodedId}`, {
        method: 'PUT',
        body: companyData,
      });
    },

    async deleteCompany(companyId) {
      const encodedId = encodeURIComponent(companyId);
      return apiFetch(`/companies/${encodedId}`, {
        method: 'DELETE',
      });
    },
  },
});
