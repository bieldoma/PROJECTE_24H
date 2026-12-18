<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useChallengesStore } from '../stores/challenges.store.js';
import '../assets/challenge-create.css';

const challengesStore = useChallengesStore();
const route = useRoute();
const router = useRouter();

const challengeId = String(route?.params?.challengeId ?? '');

const hashtag = ref('');
const endDate = ref('');
const material = ref('');
const errorMessage = ref('');
const loadError = ref('');
const hashtagError = ref(false);
const isSubmitting = ref(false);

const submitLabel = computed(function submitLabelValue() {
  if (isSubmitting.value) {
    return 'Desant canvis...';
  }

  return 'Desar canvis';
});

onMounted(async function loadChallengeAndMaterialsOnMount() {
  await challengesStore.fetchChallenge(challengeId);
  const challengeError = challengesStore.error;
  await challengesStore.fetchMaterials();
  const materialsError = challengesStore.error;

  // fetchMaterials limpia error: se guarda el primero para no perder el fallo del reto.
  if (challengeError !== '') {
    loadError.value = challengeError;
  } else {
    loadError.value = materialsError;
  }

  const challenge = challengesStore.currentChallenge;
  if (challenge !== null) {
    hashtag.value = challenge.hashtag ?? '';
    // EL FORMULARIO USA YYYY-MM-DD: el backend espera esa forma, no el ISO completo.
    endDate.value = formatEndDate(challenge.endDate);
    material.value = challenge.material ?? '';
  }
});

function formatEndDate(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.slice(0, 10);
}

function isValidHashtag() {
  const value = hashtag.value.trim();
  return value.startsWith('#') && value.length > 1 && !/\s/.test(value);
}

async function handleUpdateChallenge() {
  errorMessage.value = '';
  hashtagError.value = false;

  if (!isValidHashtag()) {
    hashtagError.value = true;
    errorMessage.value = "No s'ha pogut desar el repte: el hashtag té un format invàlid.";
    return;
  }

  isSubmitting.value = true;

  try {
    await challengesStore.updateChallenge(challengeId, {
      hashtag: hashtag.value,
      endDate: endDate.value,
      material: material.value,
    });
    await router.push(`/challenges/${challengeId}/videos`);
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <main class="page-shell challenge-edit-view">
    <div>
      <RouterLink class="back-pill" to="/challenges">
        <span class="icon icon--18" data-icon="arrow_back" aria-hidden="true"></span>
        <span>Tornar a Reptes</span>
      </RouterLink>
    </div>

    <section class="ds-card challenge-create-card">
      <header class="challenge-create-header">
        <span class="ds-badge ds-badge--pill">Acció d'administrador</span>
        <h1 class="challenge-create-title">Editar repte</h1>
        <p class="challenge-create-intro">Modifica el hashtag, la data límit i el material del repte.</p>
      </header>

      <div v-if="errorMessage" class="ds-alert ds-alert--error">
        <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
        <span role="alert">{{ errorMessage }}</span>
      </div>
      <div v-else-if="loadError" class="ds-alert ds-alert--error">
        <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
        <span role="alert">{{ loadError }}</span>
      </div>

      <form class="challenge-create-form" @submit.prevent="handleUpdateChallenge">
        <div class="ds-field">
          <label class="ds-label" for="challenge-hashtag">Hashtag</label>
          <div class="ds-input-wrap">
            <span class="icon icon--20 ds-input-icon" data-icon="tag" aria-hidden="true"></span>
            <input
              id="challenge-hashtag"
              v-model="hashtag"
              class="ds-input ds-input--soft"
              :class="{ 'ds-input--invalid': hashtagError }"
              type="text"
              placeholder="#SachetMonomaterial"
              aria-describedby="edit-hashtag-hint"
              required
            />
          </div>
          <span id="edit-hashtag-hint" class="ds-hint">Ha de començar per # i no contenir espais.</span>
          <span v-if="hashtagError" class="challenge-field-error" role="alert"
            >Introdueix un hashtag vàlid sense espais.</span
          >
        </div>

        <div class="ds-field">
          <label class="ds-label" for="challenge-end-date">Data límit</label>
          <input
            id="challenge-end-date"
            v-model="endDate"
            class="ds-input ds-input--soft challenge-create-date"
            type="date"
            required
          />
        </div>

        <div class="ds-field">
          <label class="ds-label" for="challenge-material">Material</label>
          <select id="challenge-material" v-model="material" class="ds-select" required>
            <option value="" disabled>Tria un material</option>
            <option v-for="item in challengesStore.materials" :key="item" :value="item">
              {{ item }}
            </option>
          </select>
        </div>

        <div class="challenge-create-actions">
          <RouterLink class="ds-btn ds-btn--outline" :to="`/challenges/${challengeId}/videos`"
            >Cancel·lar</RouterLink
          >
          <button type="submit" class="ds-btn ds-btn--primary" :disabled="isSubmitting">
            <span class="icon icon--18" data-icon="save" aria-hidden="true"></span>
            {{ submitLabel }}
          </button>
        </div>
      </form>
    </section>
  </main>
</template>
