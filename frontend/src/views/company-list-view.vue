<script setup>
import '../assets/company-list.css';
import { onMounted, ref } from 'vue';
import CompanyCard from '../components/company-card.vue';
import { useCompaniesStore } from '../stores/companies.store.js';

const companiesStore = useCompaniesStore();

const nameFilter = ref('');

onMounted(function loadCompaniesOnMount() {
  companiesStore.fetchCompanies();
});

function applyNameFilter() {
  companiesStore.fetchCompanies(nameFilter.value);
}
</script>

<template>
  <section class="company-list-view page">
    <header class="company-page-header">
      <h1 class="company-page-title">Empreses</h1>
      <p class="company-page-subtitle">
        Directori de canals i marques participants en els reptes de vídeo 12-24H.
      </p>
    </header>

    <form class="company-search card" @submit.prevent="applyNameFilter">
      <div class="company-search__field field">
        <label for="company-name-filter">Cercar per nom</label>
        <div class="company-search__input">
          <svg
            class="company-search__icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="company-name-filter"
            v-model="nameFilter"
            class="input"
            type="text"
            placeholder="Nom de l'empresa o canal..."
          />
        </div>
      </div>
      <button type="submit" class="btn btn-primary company-search__submit">
        <svg
          class="company-search__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.65" y2="16.65" />
        </svg>
        Cercar
      </button>
    </form>

    <p v-if="companiesStore.error" class="error-message" role="alert">{{ companiesStore.error }}</p>
    <div v-else-if="companiesStore.loading" class="company-loading" role="status">
      <span class="company-loading__spinner" aria-hidden="true"></span>
      <p class="company-loading__text">Carregant empreses...</p>
    </div>
    <div v-else-if="companiesStore.companies.length === 0" class="company-empty">
      <svg
        class="company-empty__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M3 21h18" />
        <path d="M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-6h6v6" />
        <path d="M9 10h.01M15 10h.01" />
      </svg>
      <p class="company-empty__text">No hi ha empreses.</p>
    </div>
    <ul v-else class="company-list">
      <li v-for="company in companiesStore.companies" :key="company.companyId">
        <CompanyCard :company="company" />
      </li>
    </ul>
  </section>
</template>
