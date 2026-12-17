<script setup>
import { onMounted, ref } from 'vue';
import ChallengeCard from '../components/challenge-card.vue';
import { useAuthStore } from '../stores/auth.store.js';
import { useChallengesStore } from '../stores/challenges.store.js';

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
  <section class="challenge-list-view">
    <h2>Reptes</h2>

    <RouterLink v-if="authStore.isAdmin" to="/challenges/new">Crear repte</RouterLink>

    <form class="challenge-filter" @submit.prevent="applyHashtagFilter">
      <label for="hashtag-filter">Hashtag</label>
      <input id="hashtag-filter" v-model="hashtagFilter" type="text" placeholder="#repte" />
      <button type="submit">Filtrar</button>
    </form>

    <p v-if="challengesStore.error" class="error-message" role="alert">{{ challengesStore.error }}</p>
    <p v-else-if="challengesStore.loading">Carregant reptes...</p>
    <p v-else-if="challengesStore.challenges.length === 0">No hi ha reptes.</p>
    <ul v-else class="challenge-list">
      <li v-for="challenge in challengesStore.challenges" :key="challenge.challengeId">
        <ChallengeCard :challenge="challenge" />
      </li>
    </ul>
  </section>
</template>
