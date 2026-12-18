<script setup>
import { onMounted, ref } from 'vue';
import ChallengeCard from '../components/challenge-card.vue';
import { useAuthStore } from '../stores/auth.store.js';
import { useChallengesStore } from '../stores/challenges.store.js';
import '../assets/challenge-list.css';

const authStore = useAuthStore();
const challengesStore = useChallengesStore();

const hashtagFilter = ref('');

onMounted(function loadChallengesOnMount() {
  challengesStore.fetchChallenges();
});

function applyHashtagFilter() {
  challengesStore.fetchChallenges(hashtagFilter.value);
}
</script>

<template>
  <section class="challenge-list-view page">
    <header class="challenge-page-header">
      <div class="challenge-page-heading">
        <h2 class="challenge-page-title">Reptes</h2>
        <p class="challenge-page-subtitle">
          Reptes de vídeo a YouTube per a formats monodosis i materials d'envasat. Selecciona un
          repte per consultar la classificació per visites.
        </p>
      </div>
      <RouterLink
        v-if="authStore.isAdmin"
        to="/challenges/new"
        class="btn btn-primary challenge-create-link"
      >Crear repte<svg class="challenge-create-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg></RouterLink>
    </header>

    <form class="challenge-filter card" @submit.prevent="applyHashtagFilter">
      <div class="field challenge-filter-field">
        <label for="hashtag-filter">Filtrar per hashtag</label>
        <div class="challenge-input-wrap">
          <svg class="challenge-input-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M3 3h6l8 8-6 6-8-8V3Z"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
            <circle cx="7" cy="7" r="1.25" fill="currentColor" />
          </svg>
          <input
            id="hashtag-filter"
            v-model="hashtagFilter"
            class="input"
            type="text"
            placeholder="Ex. #SachetSensePlàstic"
          />
        </div>
      </div>
      <button type="submit" class="btn btn-secondary challenge-submit">Filtrar<svg
        class="challenge-filter-icon"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path d="M3 5h14M5 10h10M7 15h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg></button>
    </form>

    <p v-if="challengesStore.error" class="error-message" role="alert">{{ challengesStore.error }}</p>
    <div v-else-if="challengesStore.loading" class="challenge-grid" aria-busy="true">
      <div class="challenge-skeleton card">
        <span class="challenge-skeleton-line challenge-skeleton-chip"></span>
        <span class="challenge-skeleton-line challenge-skeleton-title"></span>
        <span class="challenge-skeleton-line challenge-skeleton-date"></span>
        <span class="challenge-skeleton-line challenge-skeleton-link"></span>
      </div>
      <div class="challenge-skeleton card">
        <span class="challenge-skeleton-line challenge-skeleton-chip-short"></span>
        <span class="challenge-skeleton-line challenge-skeleton-title-short"></span>
        <span class="challenge-skeleton-line challenge-skeleton-date"></span>
        <span class="challenge-skeleton-line challenge-skeleton-link"></span>
      </div>
      <div class="challenge-skeleton card">
        <span class="challenge-skeleton-line challenge-skeleton-chip"></span>
        <span class="challenge-skeleton-line challenge-skeleton-title-long"></span>
        <span class="challenge-skeleton-line challenge-skeleton-date"></span>
        <span class="challenge-skeleton-line challenge-skeleton-link"></span>
      </div>
      <p class="sr-only">Carregant reptes...</p>
    </div>
    <div v-else-if="challengesStore.challenges.length === 0" class="challenge-empty card">
      <svg class="challenge-empty-icon" width="48" height="60" viewBox="0 0 48 60" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="44" height="56" rx="8" stroke="currentColor" stroke-width="2" />
        <line x1="8" y1="10" x2="14" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <line x1="18" y1="10" x2="24" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <line x1="28" y1="10" x2="34" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <line x1="38" y1="10" x2="40" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <line x1="2" y1="16" x2="46" y2="16" stroke="currentColor" stroke-width="1.5" />
      </svg>
      <h3 class="challenge-empty-title">Cap repte disponible</h3>
      <p class="challenge-empty-text">No hi ha reptes.</p>
    </div>
    <ul v-else class="challenge-list challenge-grid">
      <li v-for="challenge in challengesStore.challenges" :key="challenge.challengeId">
        <ChallengeCard :challenge="challenge" />
      </li>
    </ul>
  </section>
</template>
