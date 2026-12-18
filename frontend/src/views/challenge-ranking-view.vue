<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth.store.js';
import { useChallengesStore } from '../stores/challenges.store.js';
import '../assets/challenge-ranking.css';

const authStore = useAuthStore();
const challengesStore = useChallengesStore();
const route = useRoute();

const challengeId = String(route?.params?.challengeId ?? '');
const searchSummary = ref('');
const errorMessage = ref('');

onMounted(function loadChallengeAndRankingOnMount() {
  loadChallengeAndRanking();
});

async function loadChallengeAndRanking() {
  await challengesStore.fetchChallenge(challengeId);
  await challengesStore.fetchRanking(challengeId);
}

async function handleSearch() {
  errorMessage.value = '';

  try {
    await challengesStore.searchChallenge(challengeId);
  } catch (error) {
    errorMessage.value = error.message;
    return;
  }

  searchSummary.value = buildSearchSummary(challengesStore.searchResult);
  await loadChallengeAndRanking();
}

function buildSearchSummary(result) {
  const videosFound = result?.videosFound ?? 0;
  const newVideos = result?.newVideos ?? 0;
  const newCompanies = result?.newCompanies ?? 0;

  return `Cerca finalitzada: ${videosFound} vídeos trobats, ${newVideos} de nous i ${newCompanies} empreses noves.`;
}

function formatEndDate(endDate) {
  if (typeof endDate !== 'string') {
    return '';
  }

  return endDate.slice(0, 10);
}
</script>

<template>
  <div class="page challenge-ranking-view">
    <RouterLink class="back-link" to="/challenges">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 12H5"></path>
        <path d="m12 19-7-7 7-7"></path>
      </svg>
      Tornar a Reptes
    </RouterLink>

    <section v-if="challengesStore.currentChallenge" class="card challenge-header">
      <div class="challenge-header__accent" aria-hidden="true">
        <svg width="28" height="36" viewBox="0 0 48 60" fill="none">
          <rect x="2" y="2" width="44" height="56" rx="8" stroke="currentColor" stroke-width="2.5"></rect>
          <line x1="9" y1="10" x2="15" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
          <line x1="20" y1="10" x2="28" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
          <line x1="33" y1="10" x2="39" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
          <line x1="2" y1="17" x2="46" y2="17" stroke="currentColor" stroke-width="1.5"></line>
        </svg>
      </div>

      <div class="challenge-header__body">
        <div class="challenge-header__meta">
          <p class="badge">Material: {{ challengesStore.currentChallenge.material }}</p>
          <p class="challenge-header__deadline">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2"></rect>
              <path d="M16 3v4M8 3v4M3 11h18"></path>
            </svg>
            Data límit: {{ formatEndDate(challengesStore.currentChallenge.endDate) }}
          </p>
        </div>

        <h2>{{ challengesStore.currentChallenge.hashtag }}</h2>
        <p class="challenge-header__hint">
          Classificació ordenada per total de visites acumulades; els likes desempaten en cas d'igualtat.
        </p>
      </div>

      <div class="challenge-header__actions">
        <RouterLink class="btn btn-secondary" :to="`/challenges/${challengeId}/videos`">Veure vídeos</RouterLink>
        <button v-if="authStore.isAdmin" type="button" class="btn btn-primary challenge-search-button" @click="handleSearch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>Cercar</button>
      </div>
    </section>

    <section v-if="challengesStore.currentChallenge?.winner" class="card winner-card">
      <p class="winner-card__label">Guanyador</p>
      <h3 class="winner-card__name">
        <RouterLink :to="`/companies/${challengesStore.currentChallenge.winner.companyId}`">
          {{ challengesStore.currentChallenge.winner.name }}
        </RouterLink>
      </h3>
    </section>

    <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
    <p v-else-if="challengesStore.error" class="error-message" role="alert">{{ challengesStore.error }}</p>

    <p v-if="searchSummary" class="search-summary" role="status">{{ searchSummary }}</p>

    <div class="card ranking-card">
      <template v-if="challengesStore.ranking.length > 0">
        <div class="ranking-table-wrap">
          <table class="ranking-table">
            <thead>
              <tr>
                <th scope="col" class="rank-col">Posició</th>
                <th scope="col">Empresa</th>
                <th scope="col" class="num-col">Visites</th>
                <th scope="col" class="num-col">M'agrada</th>
                <th scope="col" class="num-col">Vídeos</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in challengesStore.ranking" :key="entry.companyId">
                <td><span class="rank-badge">{{ entry.position }}</span></td>
                <td class="company-cell">{{ entry.name }}</td>
                <td class="num-cell">{{ entry.totalViews }}</td>
                <td class="num-cell">{{ entry.totalLikes }}</td>
                <td class="num-cell">{{ entry.videoCount }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 7h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"></path>
          <path d="m16 11 5-3v8l-5-3"></path>
          <path d="M3 3l18 18"></path>
        </svg>
        <p class="empty-state__title">No hi ha vídeos.</p>
        <p class="empty-state__hint">
          Quan les empreses participants publiquin vídeos amb el hashtag del repte i s'executi la cerca, la classificació apareixerà aquí.
        </p>
      </div>
    </div>
  </div>
</template>
