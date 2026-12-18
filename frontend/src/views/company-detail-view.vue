<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store.js';
import { useCompaniesStore } from '../stores/companies.store.js';
import '../assets/company-detail.css';

const companiesStore = useCompaniesStore();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const companyId = String(route?.params?.companyId ?? '');
const deleteError = ref('');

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

async function handleDeleteCompany() {
  deleteError.value = '';
  const companyName = companiesStore.companyDetail?.name ?? '';
  const confirmed = window.confirm(`Vols eliminar l’empresa ${companyName}?`);
  if (!confirmed) {
    return;
  }

  try {
    await companiesStore.deleteCompany(companyId);
    await router.push('/companies');
  } catch (error) {
    deleteError.value = error.message;
  }
}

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

      <div v-if="authStore.isAdmin" class="company-header__actions">
        <RouterLink class="ds-btn ds-btn--outline" :to="`/companies/${companyId}/edit`">
          <span class="icon icon--18" data-icon="edit" aria-hidden="true"></span>
          <span>Editar empresa</span>
        </RouterLink>
        <button type="button" class="ds-btn ds-btn--outline" @click="handleDeleteCompany">
          <span class="icon icon--18" data-icon="delete" aria-hidden="true"></span>
          <span>Eliminar empresa</span>
        </button>
      </div>
    </section>

    <p v-if="companiesStore.error" class="error-message" role="alert">{{ companiesStore.error }}</p>
    <p v-if="deleteError" class="error-message" role="alert">{{ deleteError }}</p>

    <section v-if="companiesStore.companyDetail" class="card company-challenges">
      <h2 class="company-challenges__title">Reptes en què participa</h2>

      <div v-if="challenges.length > 0" class="company-challenges__grid">
        <RouterLink
          v-for="challenge in challenges"
          :key="challenge.challengeId"
          class="challenge-card"
          :to="`/challenges/${challenge.challengeId}/videos`"
          :aria-label="`Veure els vídeos de ${challenge.hashtag}`"
        >
          <span class="challenge-card__header">
            <span class="challenge-card__hashtag">{{ challenge.hashtag }}</span>
            <span v-if="challenge.won" class="badge winner-badge">Guanyador</span>
          </span>
          <span class="challenge-card__material">Material: {{ challenge.material }}</span>
          <span class="challenge-card__date">Data límit: {{ formatEndDate(challenge.endDate) }}</span>
          <span class="challenge-card__stats">
            <span>Visites: {{ challenge.totalViews }}</span>
            <span>M'agrada: {{ challenge.totalLikes }}</span>
            <span>Vídeos: {{ challenge.videoCount }}</span>
          </span>
        </RouterLink>
      </div>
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
