import { defineStore } from 'pinia';
import { apiFetch } from '../services/api.js';

export const useChallengesStore = defineStore('challenges', {
  state() {
    return {
      challenges: [],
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
  },
});
