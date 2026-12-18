<script setup>
import { computed, onMounted, ref } from 'vue';
import CompanyCard from '../components/company-card.vue';
import { useAuthStore } from '../stores/auth.store.js';
import { useCompaniesStore } from '../stores/companies.store.js';
import '../assets/company-list.css';

const companiesStore = useCompaniesStore();
const authStore = useAuthStore();

const nameFilter = ref('');

const companiesCount = computed(function companiesCountValue() {
  return companiesStore.companies.length;
});

onMounted(function loadCompaniesOnMount() {
  companiesStore.fetchCompanies();
});

function applyNameFilter() {
  companiesStore.fetchCompanies(nameFilter.value);
}
</script>

<template>
  <main class="page-shell company-list-view">
    <section class="ds-card company-hero">
      <div class="company-hero__panel">
        <div class="company-hero__text">
          <div class="company-hero__badges">
            <span class="ds-badge ds-badge--mint">Directori 12-24H</span>
            <span class="ds-badge ds-badge--mint-outline">12-24H</span>
            <span class="company-hero__meta">
              <span class="icon icon--16" data-icon="groups" aria-hidden="true"></span>
              <span>Canals i marques participants</span>
            </span>
          </div>
          <h1 class="company-hero__title">Empreses</h1>
          <p class="company-hero__desc">
            Directori de canals i marques participants en els reptes de vídeo 12-24H.
          </p>
          <RouterLink
            v-if="authStore.isAdmin"
            class="ds-btn ds-btn--primary company-hero__create"
            to="/companies/new"
          >
            <span class="icon icon--18" data-icon="add" aria-hidden="true"></span>
            <span>Crear empresa</span>
          </RouterLink>
        </div>
        <div class="company-hero__art" aria-hidden="true">
          <svg width="32" height="40" viewBox="0 0 48 60" fill="none">
            <rect x="2" y="2" width="44" height="56" rx="8" stroke="currentColor" stroke-width="2.5"></rect>
            <line x1="9" y1="10" x2="15" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
            <line x1="20" y1="10" x2="28" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
            <line x1="33" y1="10" x2="39" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
            <line x1="2" y1="17" x2="46" y2="17" stroke="currentColor" stroke-width="1.5"></line>
          </svg>
        </div>
      </div>

      <div class="company-summary">
        <div class="company-summary__cell">
          <span class="company-summary__label">Empreses participants</span>
          <span class="company-summary__value">{{ companiesCount }}</span>
        </div>
        <div class="company-summary__cell">
          <span class="company-summary__label">Ordre</span>
          <span class="company-summary__value">Alfabètic</span>
        </div>
        <div class="company-summary__cell">
          <span class="company-summary__label">Reptes</span>
          <span class="company-summary__value">12-24H</span>
        </div>
      </div>
    </section>

    <form class="ds-card company-search" @submit.prevent="applyNameFilter">
      <div class="ds-field company-search__field">
        <label class="ds-label ds-label--sm" for="company-name-filter">Cercar per nom</label>
        <div class="ds-input-wrap">
          <span class="icon icon--20 ds-input-icon" data-icon="search" aria-hidden="true"></span>
          <input
            id="company-name-filter"
            v-model="nameFilter"
            class="ds-input ds-input--soft"
            type="text"
            placeholder="Nom de l'empresa o canal..."
          />
        </div>
      </div>
      <button type="submit" class="ds-btn ds-btn--primary company-search__submit">
        <span class="icon icon--18" data-icon="search" aria-hidden="true"></span>
        <span>Cercar</span>
      </button>
    </form>

    <div v-if="companiesStore.error" class="ds-alert ds-alert--error">
      <span class="icon icon--22" data-icon="error" aria-hidden="true"></span>
      <div class="ds-alert__content">
        <h2 class="ds-alert__title">No s'han pogut carregar les empreses</h2>
        <p role="alert">{{ companiesStore.error }}</p>
      </div>
    </div>

    <section v-else-if="companiesStore.loading" class="ds-skeleton-grid" aria-busy="true">
      <div v-for="item in 3" :key="item" class="ds-skeleton-card">
        <div class="ds-skeleton-block company-skeleton__art"></div>
        <div class="ds-skeleton-block company-skeleton__title"></div>
        <div class="ds-skeleton-block company-skeleton__line"></div>
      </div>
      <p class="sr-only">Carregant empreses...</p>
    </section>

    <section v-else-if="companiesStore.companies.length === 0" class="ds-card ds-empty company-empty">
      <svg
        class="ds-empty__icon"
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 21h18"></path>
        <path d="M5 21V7l7-4 7 4v14"></path>
        <path d="M9 21v-6h6v6"></path>
        <path d="M9 10h.01M15 10h.01"></path>
      </svg>
      <h2 class="ds-empty__title">Cap empresa disponible</h2>
      <p class="ds-empty__text">No hi ha empreses.</p>
    </section>

    <ul v-else class="company-list">
      <li v-for="(company, index) in companiesStore.companies" :key="company.companyId">
        <CompanyCard :company="company" :index="index" />
      </li>
    </ul>
  </main>
</template>
