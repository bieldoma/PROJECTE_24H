<script setup>
import { onMounted } from 'vue';
import { useChallengesStore } from '../stores/challenges.store.js';
import '../assets/dashboard.css';

const challengesStore = useChallengesStore();

onMounted(function loadDashboardOnMount() {
  challengesStore.fetchDashboard();
});

function formatEndDate(endDate) {
  if (typeof endDate !== 'string') {
    return '';
  }

  return endDate.slice(0, 10);
}

function formatShortDate(endDate) {
  const isoDate = formatEndDate(endDate);
  const parts = isoDate.split('-');
  if (parts.length !== 3) {
    return isoDate;
  }
  return `${parts[2]}/${parts[1]}/${parts[0].slice(2)}`;
}
</script>

<template>
  <div class="page dashboard-view">
    <h1 class="dashboard-title">Panell</h1>

    <p v-if="challengesStore.error" class="error-message" role="alert">{{ challengesStore.error }}</p>

    <section class="stats-grid" aria-label="Resum general">
      <article class="card stat-card">
        <p class="stat-card__label">Reptes</p>
        <p class="stat-card__value">{{ challengesStore.dashboard.counts.challenges }}</p>
      </article>
      <article class="card stat-card">
        <p class="stat-card__label">Actius</p>
        <p class="stat-card__value">{{ challengesStore.dashboard.counts.activeChallenges }}</p>
      </article>
      <article class="card stat-card">
        <p class="stat-card__label">Acabats</p>
        <p class="stat-card__value">{{ challengesStore.dashboard.counts.finishedChallenges }}</p>
      </article>
      <article class="card stat-card">
        <p class="stat-card__label">Empreses</p>
        <p class="stat-card__value">{{ challengesStore.dashboard.counts.companies }}</p>
      </article>
    </section>

    <section class="card dashboard-list">
      <h2 class="dashboard-list__title">Reptes actius</h2>

      <div v-if="challengesStore.dashboard.activeChallenges.length > 0" class="dashboard-active-grid">
        <RouterLink
          v-for="challenge in challengesStore.dashboard.activeChallenges"
          :key="challenge.challengeId"
          class="dashboard-active-card"
          :to="`/challenges/${challenge.challengeId}/videos`"
        >
          <div class="dashboard-active-card__header">
            <span class="ds-badge ds-badge--mint dashboard-active-card__material">
              {{ challenge.material }}
            </span>
            <span class="dashboard-active-card__edition">12-24H</span>
          </div>
          <h3 class="dashboard-active-card__hashtag">{{ challenge.hashtag }}</h3>
          <span class="dashboard-active-card__meta">
            <span class="icon icon--16" data-icon="calendar_today" aria-hidden="true"></span>
            <span>Data límit: {{ formatShortDate(challenge.endDate) }}</span>
          </span>
        </RouterLink>
      </div>
      <div v-else class="empty-state">
        <p class="empty-state__title">No hi ha reptes actius.</p>
      </div>
    </section>

    <section class="card dashboard-list">
      <h2 class="dashboard-list__title">Reptes acabats</h2>

      <div v-if="challengesStore.dashboard.finishedChallenges.length > 0" class="dashboard-list__items">
        <article
          v-for="challenge in challengesStore.dashboard.finishedChallenges"
          :key="challenge.challengeId"
          class="dashboard-list__item"
        >
          <RouterLink class="dashboard-list__hashtag" :to="`/challenges/${challenge.challengeId}/videos`">
            {{ challenge.hashtag }}
          </RouterLink>
          <p class="dashboard-list__meta">
            Material: {{ challenge.material }} · Data límit: {{ formatEndDate(challenge.endDate) }}
          </p>
          <p v-if="challenge.winner" class="dashboard-list__winner">
            Guanyador: {{ challenge.winner.name }}
          </p>
        </article>
      </div>
      <div v-else class="empty-state">
        <p class="empty-state__title">No hi ha reptes acabats.</p>
      </div>
    </section>
  </div>
</template>
