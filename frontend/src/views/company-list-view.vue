<script setup>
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
  <section class="company-list-view">
    <h2>Empreses</h2>

    <form class="company-filter" @submit.prevent="applyNameFilter">
      <label for="company-name-filter">Nom</label>
      <input id="company-name-filter" v-model="nameFilter" type="text" placeholder="Nom de l'empresa" />
      <button type="submit">Cercar</button>
    </form>

    <p v-if="companiesStore.error" class="error-message" role="alert">{{ companiesStore.error }}</p>
    <p v-else-if="companiesStore.loading">Carregant empreses...</p>
    <p v-else-if="companiesStore.companies.length === 0">No hi ha empreses.</p>
    <ul v-else class="company-list">
      <li v-for="company in companiesStore.companies" :key="company.companyId">
        <CompanyCard :company="company" />
      </li>
    </ul>
  </section>
</template>
