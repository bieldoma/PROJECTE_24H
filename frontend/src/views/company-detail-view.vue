<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppModal from '../components/app-modal.vue';
import { useAuthStore } from '../stores/auth.store.js';
import { useCompaniesStore } from '../stores/companies.store.js';
import '../assets/company-detail.css';

const companiesStore = useCompaniesStore();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const companyId = String(route?.params?.companyId ?? '');
const deleteError = ref('');
const editError = ref('');
const showDeleteModal = ref(false);
const showEditModal = ref(false);
const editName = ref('');
const editHandle = ref('');
const editDescription = ref('');
const editThumbnailUrl = ref('');

const challenges = computed(function getCompanyChallenges() {
  const detail = companiesStore.companyDetail;
  if (detail === null || !Array.isArray(detail.challenges)) {
    return [];
  }

  return detail.challenges;
});

const summary = computed(function companySummaryValues() {
  return {
    challenges: challenges.value.length,
    views: challenges.value.reduce(function addViews(total, challenge) {
      return total + Number(challenge.totalViews ?? 0);
    }, 0),
    videos: challenges.value.reduce(function addVideos(total, challenge) {
      return total + Number(challenge.videoCount ?? 0);
    }, 0),
  };
});

// EL RETORNO DEPENDE DEL ORIGEN: desde un rete se vuelve a sus vídeos, no al listado de empresas.
const backTo = computed(function getBackTarget() {
  if (route.query.from === 'challenge') {
    const challengeId = route.query.challengeId;
    if (typeof challengeId === 'string' && challengeId !== '') {
      return `/challenges/${challengeId}/videos`;
    }
    return '/challenges';
  }

  return '/companies';
});

const backLabel = computed(function getBackLabel() {
  if (route.query.from === 'challenge') {
    return 'Tornar a Reptes';
  }

  return 'Tornar a Empreses';
});

onMounted(function loadCompanyDetailOnMount() {
  companiesStore.fetchCompanyDetail(companyId);
});

function openEditModal() {
  const detail = companiesStore.companyDetail;
  editName.value = detail?.name ?? '';
  editHandle.value = detail?.handle ?? '';
  editDescription.value = detail?.description ?? '';
  editThumbnailUrl.value = detail?.thumbnailUrl ?? '';
  editError.value = '';
  showEditModal.value = true;
}

function closeEditModal() {
  showEditModal.value = false;
  editError.value = '';
}

async function confirmEditCompany() {
  editError.value = '';
  const editableData = {
    name: editName.value,
    handle: editHandle.value,
    description: editDescription.value,
    thumbnailUrl: editThumbnailUrl.value,
  };

  try {
    await companiesStore.updateCompany(companyId, editableData);
    await companiesStore.fetchCompanyDetail(companyId);
    closeEditModal();
  } catch (error) {
    editError.value = error.message;
  }
}

function openDeleteModal() {
  deleteError.value = '';
  showDeleteModal.value = true;
}

function closeDeleteModal() {
  showDeleteModal.value = false;
  deleteError.value = '';
}

async function confirmDeleteCompany() {
  deleteError.value = '';

  try {
    await companiesStore.deleteCompany(companyId);
    closeDeleteModal();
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
      <RouterLink class="back-link" :to="backTo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 12H5"></path>
          <path d="m12 19-7-7 7-7"></path>
        </svg>
        {{ backLabel }}
      </RouterLink>
    </nav>

    <section v-if="companiesStore.companyDetail" class="company-header">
      <div class="company-hero__panel">
        <div class="company-hero__text">
          <div class="company-hero__badges">
            <span class="company-header__wins">
              Victòries:
              <span class="company-header__wins-value">{{ companiesStore.companyDetail.wins }}</span>
            </span>
          </div>

          <div class="company-hero__identity">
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
            </div>
          </div>

          <p v-if="companiesStore.companyDetail.description" class="company-hero__desc">
            {{ companiesStore.companyDetail.description }}
          </p>
        </div>

        <div v-if="authStore.isAdmin" class="company-hero__actions">
          <button type="button" class="ds-btn ds-btn--outline" @click="openEditModal">
            <span class="icon icon--18" data-icon="edit" aria-hidden="true"></span>
            <span>Editar empresa</span>
          </button>
          <button type="button" class="ds-btn ds-btn--outline" @click="openDeleteModal">
            <span class="icon icon--18" data-icon="delete" aria-hidden="true"></span>
            <span>Eliminar empresa</span>
          </button>
        </div>
      </div>

      <div class="company-summary">
        <div class="company-summary__cell">
          <span class="company-summary__label">Reptes participants</span>
          <span class="company-summary__value">{{ summary.challenges }}</span>
        </div>
        <div class="company-summary__cell">
          <span class="company-summary__label">Total de visites</span>
          <span class="company-summary__value">{{ summary.views }}</span>
        </div>
        <div class="company-summary__cell">
          <span class="company-summary__label">Vídeos</span>
          <span class="company-summary__value">{{ summary.videos }}</span>
        </div>
      </div>
    </section>

    <p v-if="companiesStore.error" class="error-message" role="alert">{{ companiesStore.error }}</p>

    <section v-if="companiesStore.companyDetail" class="card company-challenges">
      <h2 class="company-challenges__title">Reptes en què participa</h2>

      <div v-if="challenges.length > 0" class="company-challenges__grid">
        <RouterLink
          v-for="(challenge, index) in challenges"
          :key="challenge.challengeId"
          class="challenge-card"
          :class="'challenge-card--' + (index + 1)"
          :to="`/challenges/${challenge.challengeId}/videos`"
          :aria-label="`Veure els vídeos de ${challenge.hashtag}`"
        >
          <div class="challenge-card__panel">
            <div class="challenge-card__top">
              <div class="challenge-card__badges">
                <span class="ds-badge ds-badge--mint challenge-card__material">
                  {{ challenge.material }}
                </span>
                <span v-if="challenge.won" class="badge winner-badge">Guanyador</span>
              </div>
              <span class="challenge-card__videos">{{ challenge.videoCount }} vídeos</span>
            </div>
            <div class="challenge-card__identity">
              <h3 class="challenge-card__hashtag">{{ challenge.hashtag }}</h3>
              <span class="challenge-card__date">Data límit: {{ formatEndDate(challenge.endDate) }}</span>
            </div>
            <div class="challenge-card__stats">
              <div class="challenge-card__stat">
                <span class="challenge-card__stat-label">Visites</span>
                <span class="challenge-card__stat-value">{{ challenge.totalViews }}</span>
              </div>
              <div class="challenge-card__stat challenge-card__stat--right">
                <span class="challenge-card__stat-label">Likes</span>
                <span class="challenge-card__stat-likes">{{ challenge.totalLikes }}</span>
              </div>
            </div>
          </div>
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

  <app-modal v-if="showEditModal" title="Editar empresa" @close="closeEditModal">
    <form id="company-edit-form" class="company-edit-form" @submit.prevent="confirmEditCompany">
      <div class="ds-field">
        <label class="ds-label" for="edit-company-id">Canal de YouTube</label>
        <input
          id="edit-company-id"
          :value="companyId"
          class="ds-input ds-input--soft"
          type="text"
          readonly
        />
        <span class="ds-hint">El canal de YouTube no es pot modificar.</span>
      </div>
      <div class="ds-field">
        <label class="ds-label" for="edit-company-name">Nom</label>
        <input
          id="edit-company-name"
          v-model="editName"
          class="ds-input ds-input--soft"
          type="text"
          required
        />
      </div>
      <div class="ds-field">
        <label class="ds-label" for="edit-company-handle">Handle</label>
        <input
          id="edit-company-handle"
          v-model="editHandle"
          class="ds-input ds-input--soft"
          type="text"
        />
      </div>
      <div class="ds-field">
        <label class="ds-label" for="edit-company-description">Descripció</label>
        <textarea
          id="edit-company-description"
          v-model="editDescription"
          class="ds-input ds-input--soft"
          rows="3"
        ></textarea>
      </div>
      <div class="ds-field">
        <label class="ds-label" for="edit-company-thumbnail-url">URL de la miniatura</label>
        <input
          id="edit-company-thumbnail-url"
          v-model="editThumbnailUrl"
          class="ds-input ds-input--soft"
          type="text"
        />
      </div>
    </form>
    <div v-if="editError" class="ds-alert ds-alert--error company-modal__error">
      <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
      <span role="alert">{{ editError }}</span>
    </div>
    <template #footer>
      <button type="button" class="ds-btn ds-btn--outline" @click="closeEditModal">
        Cancel·lar
      </button>
      <button type="submit" form="company-edit-form" class="ds-btn ds-btn--primary">
        Desar canvis
      </button>
    </template>
  </app-modal>

  <app-modal v-if="showDeleteModal" title="Eliminar empresa" @close="closeDeleteModal">
    <p class="company-modal__message">
      Vols eliminar l'empresa <strong>{{ companiesStore.companyDetail?.name }}</strong>?
    </p>
    <div v-if="deleteError" class="ds-alert ds-alert--error company-modal__error">
      <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
      <span role="alert">{{ deleteError }}</span>
    </div>
    <template #footer>
      <button type="button" class="ds-btn ds-btn--outline" @click="closeDeleteModal">
        Cancel·lar
      </button>
      <button type="button" class="ds-btn ds-btn--primary" @click="confirmDeleteCompany">
        Eliminar
      </button>
    </template>
  </app-modal>
</template>
