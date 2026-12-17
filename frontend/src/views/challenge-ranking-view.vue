<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth.store.js';
import { useChallengesStore } from '../stores/challenges.store.js';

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
  <section class="challenge-ranking-view">
    <div v-if="challengesStore.currentChallenge">
      <h2>{{ challengesStore.currentChallenge.hashtag }}</h2>
      <p>Material: {{ challengesStore.currentChallenge.material }}</p>
      <p>Data límit: {{ formatEndDate(challengesStore.currentChallenge.endDate) }}</p>
    </div>

    <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
    <p v-else-if="challengesStore.error" class="error-message" role="alert">{{ challengesStore.error }}</p>

    <button v-if="authStore.isAdmin" type="button" @click="handleSearch">Cercar</button>
    <p v-if="searchSummary" class="search-summary" role="status">{{ searchSummary }}</p>

    <p v-if="challengesStore.ranking.length === 0">No hi ha vídeos.</p>
    <table v-else class="ranking-table">
      <thead>
        <tr>
          <th scope="col">Posició</th>
          <th scope="col">Empresa</th>
          <th scope="col">Visites</th>
          <th scope="col">M'agrada</th>
          <th scope="col">Vídeos</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="entry in challengesStore.ranking" :key="entry.companyId">
          <td>{{ entry.position }}</td>
          <td>{{ entry.name }}</td>
          <td>{{ entry.totalViews }}</td>
          <td>{{ entry.totalLikes }}</td>
          <td>{{ entry.videoCount }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
