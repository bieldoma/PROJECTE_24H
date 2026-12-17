import { defineStore } from 'pinia';
import { apiFetch } from '../services/api.js';

export const useChallengesStore = defineStore('challenges', {
  state() {
    return {
      challenges: [],
      materials: [],
      loading: false,
      error: '',
    };
  },

  actions: {
    async fetchChallenges(hashtag = '') {
      this.loading = true;
      this.error = '';

      try {
        const encodedHashtag = encodeURIComponent(hashtag);
        const response = await apiFetch(`/challenges?hashtag=${encodedHashtag}`);
        this.challenges = response ?? [];
      } catch (error) {
        this.error = error.message;
        this.challenges = [];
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
  },
});
