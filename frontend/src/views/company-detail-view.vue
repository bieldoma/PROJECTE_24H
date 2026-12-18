<script setup>
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useCompaniesStore } from '../stores/companies.store.js';
import '../assets/company-detail.css';

const companiesStore = useCompaniesStore();
const route = useRoute();

const companyId = String(route?.params?.companyId ?? '');

const challenges = computed(function getCompanyChallenges() {
  const detail = companiesStore.companyDetail;
  if (detail === null || !Array.isArray(detail.challenges)) {
    return [];
  }

  return detail.challenges;
});

onMounted(function loadCompanyDetailOnMount() {
  companiesStore.fetchCompanyDetail(companyId);
});

function getInitials(name) {
  if (typeof name !== 'string') {
    return '';
  }

  const nameParts = name.split(' ');
  const firstInitial = nameParts[0]?.charAt(0) ?? '';
  const secondInitial = nameParts[1]?.charAt(0) ?? '';

  return `${firstInitial.toUpperCase()}${secondInitial.toUpperCase()}`;
}

function formatEndDate(endDate) {
  if (typeof endDate !== 'string') {
    return '';
  }

  return endDate.slice(0, 10);
}
</script>

<template>
  <div class="page company-detail-view">
    <nav class="detail-nav" aria-label="Navegació de l'empresa">
      <RouterLink class="back-link" to="/companies">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 12H5"></path>
          <path d="m12 19-7-7 7-7"></path>
        </svg>
        Tornar a Empreses
      </RouterLink>
    </nav>

    <section v-if="companiesStore.companyDetail" class="card company-header">
      <div class="company-header__identity">
        <div class="company-header__avatar">
          <img
            v-if="companiesStore.companyDetail.thumbnailUrl"
            :src="companiesStore.companyDetail.thumbnailUrl"
            :alt="companiesStore.companyDetail.name"
          />
          <span v-else class="company-header__initials" aria-hidden="true">
            {{ getInitials(companiesStore.companyDetail.name) }}
          </span>
        </div>
        <div class="company-header__text">
          <h1 class="company-header__name">{{ companiesStore.companyDetail.name }}</h1>
          <p v-if="companiesStore.companyDetail.handle" class="company-header__handle">
            {{ companiesStore.companyDetail.handle }}
          </p>
          <p v-if="companiesStore.companyDetail.description" class="company-header__description">
            {{ companiesStore.companyDetail.description }}
          </p>
        </div>
      </div>

      <p class="company-header__wins">
        Victòries:
        <span class="company-header__wins-value">{{ companiesStore.companyDetail.wins }}</span>
      </p>
    </section>

    <p v-if="companiesStore.error" class="error-message" role="alert">{{ companiesStore.error }}</p>

    <section v-if="companiesStore.companyDetail" class="card company-challenges">
      <h2 class="company-challenges__title">Reptes en què participa</h2>

      <template v-if="challenges.length > 0">
        <div class="company-challenges__table-wrap">
          <table class="company-challenges__table">
            <thead>
              <tr>
                <th scope="col">Repte</th>
                <th scope="col">Material</th>
                <th scope="col">Data límit</th>
                <th scope="col" class="num-col">Visites</th>
                <th scope="col" class="num-col">M'agrada</th>
                <th scope="col" class="num-col">Vídeos</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="challenge in challenges" :key="challenge.challengeId">
                <td class="company-challenges__challenge">
                  <RouterLink :to="`/challenges/${challenge.challengeId}/videos`">
                    {{ challenge.hashtag }}
                  </RouterLink>
                  <span v-if="challenge.won" class="badge winner-badge">Guanyador</span>
                </td>
                <td>{{ challenge.material }}</td>
                <td>{{ formatEndDate(challenge.endDate) }}</td>
                <td class="num-cell">{{ challenge.totalViews }}</td>
                <td class="num-cell">{{ challenge.totalLikes }}</td>
                <td class="num-cell">{{ challenge.videoCount }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 21h18"></path>
          <path d="M5 21V7l7-4 7 4v14"></path>
          <path d="M9 21v-6h6v6"></path>
          <path d="M9 10h.01M15 10h.01"></path>
        </svg>
        <p class="empty-state__title">No participa en cap repte.</p>
        <p class="empty-state__hint">
          Aquesta empresa encara no participa en cap repte. Quan publiqui vídeos amb l'hashtag d'un
          repte, apareixerà en aquesta llista.
        </p>
      </div>
    </section>
  </div>
</template>
