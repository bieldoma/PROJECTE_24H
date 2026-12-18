import { defineStore } from 'pinia';
import { apiFetch } from '../services/api.js';

// PANEL VACÍO: conserva la forma del estado mientras carga o falla la petición.
function createEmptyDashboard() {
  return {
    counts: {
      challenges: 0,
      activeChallenges: 0,
      finishedChallenges: 0,
      companies: 0,
    },
    activeChallenges: [],
    finishedChallenges: [],
  };
}

export const useChallengesStore = defineStore('challenges', {
  state() {
    return {
      challenges: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
      materials: [],
      currentChallenge: null,
      ranking: [],
      videos: [],
      dashboard: createEmptyDashboard(),
      searchResult: null,
      loading: false,
      error: '',
    };
  },

  actions: {
    async fetchChallenges(hashtag = '', page = 1) {
      this.loading = true;
      this.error = '';

      try {
        const encodedHashtag = encodeURIComponent(hashtag);
        const payload = (await apiFetch(`/challenges?hashtag=${encodedHashtag}&page=${page}&limit=10`)) ?? {};
        this.challenges = payload.items ?? [];
        this.total = payload.total ?? 0;
        this.page = payload.page ?? page;
        this.limit = payload.limit ?? 10;
        this.totalPages = payload.totalPages ?? 0;
      } catch (error) {
        this.error = error.message;
        this.challenges = [];
        this.total = 0;
        this.page = page;
        this.limit = 10;
        this.totalPages = 0;
      } finally {
        this.loading = false;
      }
    },

    async fetchMaterials() {
      this.error = '';

      try {
        this.materials = await apiFetch('/materials');
      } catch (error) {
        this.error = error.message;
        this.materials = [];
      }
    },

    async createChallenge(challengeData) {
      return apiFetch('/challenges', {
        method: 'POST',
        body: challengeData,
      });
    },

    async updateChallenge(challengeId, challengeData) {
      const encodedId = encodeURIComponent(challengeId);
      return apiFetch(`/challenges/${encodedId}`, {
        method: 'PUT',
        body: challengeData,
      });
    },

    async deleteChallenge(challengeId) {
      const encodedId = encodeURIComponent(challengeId);
      return apiFetch(`/challenges/${encodedId}`, {
        method: 'DELETE',
      });
    },

    async fetchChallenge(challengeId) {
      this.error = '';

      try {
        const encodedId = encodeURIComponent(challengeId);
        this.currentChallenge = await apiFetch(`/challenges/${encodedId}`);
      } catch (error) {
        this.error = error.message;
        this.currentChallenge = null;
      }
    },

    async fetchRanking(challengeId) {
      this.error = '';

      try {
        const encodedId = encodeURIComponent(challengeId);
        const ranking = await apiFetch(`/challenges/${encodedId}/ranking`);
        this.ranking = ranking ?? [];
      } catch (error) {
        this.error = error.message;
        this.ranking = [];
      }
    },

    async fetchChallengeVideos(challengeId) {
      this.error = '';

      try {
        const encodedId = encodeURIComponent(challengeId);
        const videos = await apiFetch(`/challenges/${encodedId}/videos`);
        this.videos = videos ?? [];
      } catch (error) {
        this.error = error.message;
        this.videos = [];
      }
    },

    async fetchDashboard() {
      this.error = '';

      try {
        this.dashboard = (await apiFetch('/dashboard')) ?? createEmptyDashboard();
      } catch (error) {
        this.error = error.message;
        this.dashboard = createEmptyDashboard();
      }
    },

    async searchChallenge(challengeId) {
      const encodedId = encodeURIComponent(challengeId);
      this.searchResult = await apiFetch(`/challenges/${encodedId}/search`, {
        method: 'POST',
      });
      return this.searchResult;
    },
  },
});
