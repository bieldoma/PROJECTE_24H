<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ChallengeDeleteModal from '../components/challenge-delete-modal.vue';
import { useAuthStore } from '../stores/auth.store.js';
import { useChallengesStore } from '../stores/challenges.store.js';
import '../assets/challenge-ranking.css';

const authStore = useAuthStore();
const challengesStore = useChallengesStore();
const route = useRoute();
const router = useRouter();

const challengeId = String(route?.params?.challengeId ?? '');
const errorMessage = ref('');
const searchSummary = ref('');
const isLoading = ref(false);
const isSearching = ref(false);
const showDeleteModal = ref(false);

const currentChallenge = computed(function currentChallengeValue() {
  return challengesStore.currentChallenge;
});

const ranking = computed(function rankingValue() {
  return challengesStore.ranking ?? [];
});

const podium = computed(function podiumValue() {
  return ranking.value.slice(0, 3);
});

const summary = computed(function summaryValues() {
  return {
    companies: ranking.value.length,
    views: ranking.value.reduce(function addViews(total, entry) {
      return total + Number(entry.totalViews ?? 0);
    }, 0),
    videos: ranking.value.reduce(function addVideos(total, entry) {
      return total + Number(entry.videoCount ?? 0);
    }, 0),
  };
});

const loadError = computed(function loadErrorMessage() {
  return errorMessage.value || challengesStore.error;
});

const hashtagLabel = computed(function hashtagLabelValue() {
  return currentChallenge.value?.hashtag ?? '';
});

const searchResultBody = computed(function searchResultMessage() {
  const result = challengesStore.searchResult;
  if (!result) {
    return '';
  }
  const newVideos = result.newVideos ?? 0;
  const newCompanies = result.newCompanies ?? 0;
  return `S'han processat ${newVideos} vídeos nous, s'han actualitzat ${newCompanies} empreses i s'ha recalculat la classificació.`;
});

onMounted(function loadChallengeAndRankingOnMount() {
  loadChallengeAndRanking();
});

async function loadChallengeAndRanking() {
  isLoading.value = true;

  try {
    await challengesStore.fetchChallenge(challengeId);
    await challengesStore.fetchRanking(challengeId);
  } finally {
    isLoading.value = false;
  }
}

async function handleSearch() {
  errorMessage.value = '';
  searchSummary.value = '';
  isSearching.value = true;

  try {
    await challengesStore.searchChallenge(challengeId);
    searchSummary.value = buildSearchSummary(challengesStore.searchResult);
    await loadChallengeAndRanking();
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSearching.value = false;
  }
}

async function handleDeleteDeleted() {
  showDeleteModal.value = false;
  await router.push('/challenges');
}

function buildSearchSummary(result) {
  const videosFound = result?.videosFound ?? 0;
  const newVideos = result?.newVideos ?? 0;
  const newCompanies = result?.newCompanies ?? 0;

  return `Cerca finalitzada: ${videosFound} vídeos trobats, ${newVideos} de nous i ${newCompanies} empreses noves.`;
}

function companyTarget(companyId) {
  return {
    path: `/companies/${companyId}`,
    query: { from: 'challenge', challengeId },
  };
}

async function goToCompany(companyId) {
  await router.push(companyTarget(companyId));
}

function formatEndDateIso(endDate) {
  if (typeof endDate !== 'string') {
    return '';
  }
  return endDate.slice(0, 10);
}

function formatEndDateLong(endDate) {
  const isoDate = formatEndDateIso(endDate);
  const parts = isoDate.split('-');
  if (parts.length !== 3) {
    return isoDate;
  }
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
</script>

<template>
  <main class="page-shell challenge-ranking-view">
    <div>
      <RouterLink class="back-pill" to="/challenges">
        <span class="icon icon--18" data-icon="arrow_back" aria-hidden="true"></span>
        <span>Tornar a Reptes</span>
      </RouterLink>
    </div>

    <section v-if="currentChallenge" class="ds-card ranking-hero">
      <div class="ranking-hero__panel">
        <button
          v-if="authStore.isAdmin"
          type="button"
          class="ds-btn ds-btn--outline ranking-hero__delete"
          @click="showDeleteModal = true"
        >
          Eliminar repte
        </button>

        <div class="ranking-hero__text">
          <div class="ranking-hero__badges">
            <span class="ds-badge ds-badge--mint">{{ currentChallenge.material }}</span>
            <span class="ds-badge ds-badge--mint-outline">12-24H</span>
            <span class="ranking-hero__deadline">
              <span class="icon icon--16" data-icon="calendar_today" aria-hidden="true"></span>
              <span>Data límit: {{ formatEndDateLong(currentChallenge.endDate) }}</span>
            </span>
          </div>
          <h2 class="ranking-hero__title">{{ currentChallenge.hashtag }}</h2>
          <p class="ranking-hero__desc">
            Classificació ordenada per total de visites acumulades; els likes desempaten en cas
            d'igualtat.
          </p>
          <span class="sr-only">Material: {{ currentChallenge.material }}</span>
          <span class="sr-only">Data límit: {{ formatEndDateIso(currentChallenge.endDate) }}</span>
        </div>

        <div class="ranking-hero__actions">
          <RouterLink :to="`/challenges/${challengeId}/videos`" class="ds-btn ds-btn--outline ranking-videos-link"
            >Veure vídeos</RouterLink
          >
          <button
            v-if="authStore.isAdmin"
            type="button"
            class="ds-btn ds-btn--mint ranking-search-btn"
            :disabled="isSearching"
            @click="handleSearch"
          ><span class="icon icon--20" data-icon="search" aria-hidden="true"></span>Cercar</button>
        </div>
      </div>

      <div class="ranking-summary">
        <div class="ranking-summary__cell">
          <span class="ranking-summary__label">Empreses participants</span>
          <span class="ranking-summary__value">{{ summary.companies }}</span>
        </div>
        <div class="ranking-summary__cell">
          <span class="ranking-summary__label">Total de visites</span>
          <span class="ranking-summary__value">{{ summary.views }}</span>
        </div>
        <div class="ranking-summary__cell">
          <span class="ranking-summary__label">Vídeos indexats</span>
          <span class="ranking-summary__value">{{ summary.videos }}</span>
        </div>
      </div>
    </section>

    <section v-if="currentChallenge?.winner" class="ds-card winner-card ranking-winner">
      <p class="ranking-winner__label">Guanyador</p>
      <h3 class="ranking-winner__name">
        <RouterLink :to="`/companies/${currentChallenge.winner.companyId}`">
          {{ currentChallenge.winner.name }}
        </RouterLink>
      </h3>
    </section>

    <div v-if="isSearching" class="ds-alert ds-alert--info" role="status">
      <span class="icon icon--20 ranking-spinner" data-icon="progress_activity" aria-hidden="true"></span>
      <span
        >Cercant nous vídeos a YouTube per a {{ hashtagLabel }}. Aquesta operació es realitza al
        servidor i pot trigar uns segons...</span
      >
    </div>

    <p v-if="searchSummary" class="sr-only" role="status">{{ searchSummary }}</p>

    <div v-if="searchSummary" class="ds-alert ds-alert--success ranking-search-summary">
      <span class="icon icon--20" data-icon="check_circle" aria-hidden="true"></span>
      <div class="ds-alert__content">
        <span class="ds-alert__title">Cerca a YouTube completada</span>
        <span>{{ searchResultBody }}</span>
      </div>
    </div>

    <div v-if="loadError" class="ds-alert ds-alert--error">
      <span class="icon icon--22" data-icon="error" aria-hidden="true"></span>
      <div class="ds-alert__content">
        <h2 class="ds-alert__title">No s'ha pogut carregar la classificació</h2>
        <p role="alert">{{ loadError }}</p>
      </div>
    </div>

    <section v-else-if="isLoading" class="ds-card ranking-skeleton" aria-busy="true">
      <div class="ranking-skeleton__line ranking-skeleton__line--short"></div>
      <div class="ranking-skeleton__line"></div>
      <div class="ranking-skeleton__line"></div>
      <div class="ranking-skeleton__line"></div>
      <p class="sr-only">Carregant classificació...</p>
    </section>

    <section v-else-if="ranking.length > 0" class="ranking-content">
      <div class="ranking-podium">
        <RouterLink
          v-for="(entry, index) in podium"
          :key="entry.companyId"
          class="ranking-podium__card"
          :class="'ranking-podium__card--' + (index + 1)"
          :to="companyTarget(entry.companyId)"
          :aria-label="`Veure l'empresa ${entry.name}`"
        >
          <div class="ranking-podium__panel">
            <div class="ranking-podium__top">
              <span class="ranking-podium__position">{{ index + 1 }}a posició</span>
              <span class="ranking-podium__videos">{{ entry.videoCount }} vídeos</span>
            </div>
            <h2 class="ranking-podium__name">{{ entry.name }}</h2>
          </div>
          <div class="ranking-podium__stats">
            <div class="ranking-podium__stat">
              <span class="ranking-podium__stat-label">Visites</span>
              <span class="ranking-podium__stat-value">{{ entry.totalViews }}</span>
            </div>
            <div class="ranking-podium__stat ranking-podium__stat--right">
              <span class="ranking-podium__stat-label">Likes</span>
              <span class="ranking-podium__stat-likes">{{ entry.totalLikes }}</span>
            </div>
          </div>
        </RouterLink>
      </div>

      <div class="ds-card ranking-table-card">
        <div class="ranking-table-wrap">
          <table class="ranking-table">
            <thead>
              <tr>
                <th scope="col" class="rank-col">Posició</th>
                <th scope="col">Empresa</th>
                <th scope="col" class="num-col">Visites</th>
                <th scope="col" class="num-col">Likes <span class="sr-only">M'agrada</span></th>
                <th scope="col" class="num-col">
                  Nombre de vídeos <span class="sr-only">Vídeos</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="entry in ranking"
                :key="entry.companyId"
                tabindex="0"
                @click="goToCompany(entry.companyId)"
                @keydown.enter="goToCompany(entry.companyId)"
                @keydown.space.prevent="goToCompany(entry.companyId)"
              >
                <td>
                  <span class="rank-number">{{ entry.position }}</span>
                </td>
                <td>
                  <RouterLink class="ranking-company" :to="companyTarget(entry.companyId)" @click.stop>
                    {{ entry.name }}
                  </RouterLink>
                </td>
                <td class="num-col"><span class="ranking-views">{{ entry.totalViews }}</span></td>
                <td class="num-col"><span class="ranking-likes">{{ entry.totalLikes }}</span></td>
                <td class="num-col"><span class="ranking-videos">{{ entry.videoCount }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section v-else class="ds-card ds-empty ranking-empty">
      <svg width="48" height="60" viewBox="0 0 48 60" fill="none" aria-hidden="true" class="ds-empty__icon">
        <rect x="2" y="2" width="44" height="56" rx="8" stroke="currentColor" stroke-width="2"></rect>
        <line x1="8" y1="10" x2="14" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>
        <line x1="18" y1="10" x2="24" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>
        <line x1="28" y1="10" x2="34" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>
        <line x1="38" y1="10" x2="40" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"></line>
        <line x1="2" y1="16" x2="46" y2="16" stroke="currentColor" stroke-width="1.5"></line>
      </svg>
      <h2 class="ds-empty__title">Encara no hi ha vídeos en aquest repte</h2>
      <p class="ds-empty__text">
        Quan les empreses participants publiquin vídeos amb el hashtag del repte i s'executi la
        cerca, la classificació apareixerà aquí.
      </p>
      <p class="sr-only">No hi ha vídeos.</p>
    </section>

    <ChallengeDeleteModal
      v-if="showDeleteModal && currentChallenge"
      :challenge="currentChallenge"
      @close="showDeleteModal = false"
      @deleted="handleDeleteDeleted"
    />
  </main>
</template>
