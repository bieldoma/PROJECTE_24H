<script setup>
import { onMounted, ref } from 'vue';
import ChallengeCard from '../components/challenge-card.vue';
import ChallengeDeleteModal from '../components/challenge-delete-modal.vue';
import ChallengeEditModal from '../components/challenge-edit-modal.vue';
import { useAuthStore } from '../stores/auth.store.js';
import { useChallengesStore } from '../stores/challenges.store.js';
import '../assets/challenge-list.css';

const authStore = useAuthStore();
const challengesStore = useChallengesStore();

const hashtagFilter = ref('');
const editingChallenge = ref(null);
const deletingChallenge = ref(null);

onMounted(function loadChallengesOnMount() {
  challengesStore.fetchChallenges();
});

function applyHashtagFilter() {
  challengesStore.fetchChallenges(hashtagFilter.value, 1);
}

function resetFilter() {
  hashtagFilter.value = '';
  challengesStore.fetchChallenges('', 1);
}

function goToPreviousPage() {
  challengesStore.fetchChallenges(hashtagFilter.value, challengesStore.page - 1);
}

function goToNextPage() {
  challengesStore.fetchChallenges(hashtagFilter.value, challengesStore.page + 1);
}

function handleEditSaved() {
  editingChallenge.value = null;
  challengesStore.fetchChallenges(hashtagFilter.value, challengesStore.page);
}

function handleDeleteDeleted() {
  deletingChallenge.value = null;

  let targetPage = challengesStore.page;
  // SI LA PÁGINA ACTUAL QUEDA VACÍA, SE VUELVE A LA ANTERIOR.
  if (challengesStore.challenges.length <= 1 && challengesStore.page > 1) {
    targetPage = challengesStore.page - 1;
  }

  challengesStore.fetchChallenges(hashtagFilter.value, targetPage);
}
</script>

<template>
  <main class="page-shell challenge-list-view">
    <section class="challenge-page-header">
      <div class="challenge-page-header__row">
        <div class="challenge-page-heading">
          <h1 class="challenge-page-title">Reptes</h1>
          <p class="challenge-page-subtitle">
            Reptes de vídeo a YouTube per a formats monodosis i materials d'envasat. Selecciona un
            repte per consultar la classificació per visites.
          </p>
        </div>
        <RouterLink
          v-if="authStore.isAdmin"
          to="/challenges/new"
          class="ds-btn ds-btn--primary challenge-create-link"
        ><span class="icon icon--20" data-icon="add" aria-hidden="true"></span>Crear repte</RouterLink>
      </div>

      <form class="ds-card challenge-filter" @submit.prevent="applyHashtagFilter">
        <div class="ds-field challenge-filter__field">
          <label class="ds-label ds-label--sm" for="hashtag-filter">Filtrar per hashtag</label>
          <div class="ds-input-wrap">
            <span class="icon icon--20 ds-input-icon" data-icon="tag" aria-hidden="true"></span>
            <input
              id="hashtag-filter"
              v-model="hashtagFilter"
              class="ds-input ds-input--soft"
              type="text"
              placeholder="Ex. #SachetSensePlàstic"
            />
          </div>
        </div>
        <button type="submit" class="ds-btn ds-btn--primary challenge-filter__submit">
          <span class="icon icon--18" data-icon="filter_list" aria-hidden="true"></span>
          <span>Filtrar</span>
        </button>
      </form>
    </section>

    <div v-if="challengesStore.error" class="ds-alert ds-alert--error">
      <span class="icon icon--22" data-icon="error" aria-hidden="true"></span>
      <div class="ds-alert__content">
        <h2 class="ds-alert__title">Error en carregar els reptes</h2>
        <p role="alert">{{ challengesStore.error }}</p>
      </div>
    </div>

    <section v-else-if="challengesStore.loading" class="ds-skeleton-grid" aria-busy="true">
      <div v-for="item in 3" :key="item" class="ds-skeleton-card">
        <div class="ds-skeleton-block challenge-skeleton__art"></div>
        <div class="ds-skeleton-block challenge-skeleton__title"></div>
        <div class="ds-skeleton-block challenge-skeleton__line"></div>
      </div>
      <p class="sr-only">Carregant reptes...</p>
    </section>

    <section v-else-if="challengesStore.challenges.length === 0" class="ds-card ds-empty challenge-empty">
      <svg
        class="ds-empty__icon"
        width="48"
        height="60"
        viewBox="0 0 48 60"
        fill="none"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="44" height="56" rx="8" stroke="currentColor" stroke-width="2"></rect>
        <line x1="8" y1="10" x2="14" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>
        <line x1="18" y1="10" x2="24" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>
        <line x1="28" y1="10" x2="34" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>
        <line x1="38" y1="10" x2="40" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>
        <line x1="2" y1="16" x2="46" y2="16" stroke="currentColor" stroke-width="1.5"></line>
      </svg>
      <h2 class="ds-empty__title">Cap repte disponible</h2>
      <p class="ds-empty__text">
        No s'ha trobat cap repte actiu amb aquest criteri de cerca. Prova un altre hashtag o torna a
        mostrar tots els reptes.
      </p>
      <button type="button" class="ds-btn ds-btn--outline challenge-empty__btn" @click="resetFilter">
        Mostrar tots els reptes
      </button>
      <p class="sr-only">No hi ha reptes.</p>
    </section>

    <ul v-else class="challenge-grid challenge-list">
      <li v-for="(challenge, index) in challengesStore.challenges" :key="challenge.challengeId">
        <div class="challenge-list-item">
          <ChallengeCard :challenge="challenge" :index="index" />
          <div v-if="authStore.isAdmin" class="challenge-list-actions">
            <button type="button" class="ds-btn ds-btn--outline" @click="editingChallenge = challenge">
              Editar
            </button>
            <button type="button" class="ds-btn ds-btn--outline" @click="deletingChallenge = challenge">
              Eliminar
            </button>
          </div>
        </div>
      </li>
    </ul>

    <nav v-if="challengesStore.totalPages > 0" class="challenge-pagination" aria-label="Paginació de reptes">
      <button type="button" class="ds-btn ds-btn--outline" :disabled="challengesStore.page <= 1" @click="goToPreviousPage">Anterior</button>
      <span class="challenge-pagination__info">Pàgina {{ challengesStore.page }} de {{ challengesStore.totalPages }}</span>
      <button type="button" class="ds-btn ds-btn--outline" :disabled="challengesStore.page >= challengesStore.totalPages" @click="goToNextPage">Següent</button>
    </nav>

    <ChallengeEditModal
      v-if="editingChallenge"
      :challenge="editingChallenge"
      @close="editingChallenge = null"
      @saved="handleEditSaved"
    />
    <ChallengeDeleteModal
      v-if="deletingChallenge"
      :challenge="deletingChallenge"
      @close="deletingChallenge = null"
      @deleted="handleDeleteDeleted"
    />
  </main>
</template>
