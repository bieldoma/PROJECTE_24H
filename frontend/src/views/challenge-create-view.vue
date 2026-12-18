<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useChallengesStore } from '../stores/challenges.store.js';
import '../assets/challenge-create.css';

const challengesStore = useChallengesStore();
const router = useRouter();

const hashtag = ref('#SachetMonomaterial');
const endDate = ref('2026-06-30');
const material = ref('');
const errorMessage = ref('');
const hashtagError = ref(false);
const isSubmitting = ref(false);

onMounted(async function loadMaterialsOnMount() {
  await challengesStore.fetchMaterials();
  if (!material.value && challengesStore.materials.length > 0) {
    material.value = challengesStore.materials[0];
  }
});

const previewHashtag = computed(function previewHashtagValue() {
  return hashtag.value.trim() || '#NouRepte';
});

const previewMaterial = computed(function previewMaterialValue() {
  return material.value || 'Film reciclable PP';
});

const previewDeadline = computed(function previewDeadlineValue() {
  const parts = String(endDate.value).split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0].slice(2)}`;
  }
  return '--/--/--';
});

function isValidHashtag() {
  const value = hashtag.value.trim();
  return value.startsWith('#') && value.length > 1 && !/\s/.test(value);
}

async function handleCreateChallenge() {
  errorMessage.value = '';
  hashtagError.value = false;

  if (!isValidHashtag()) {
    hashtagError.value = true;
    errorMessage.value =
      "No s'ha pogut crear el repte: el hashtag ja existeix o té un format invàlid.";
    return;
  }

  isSubmitting.value = true;

  try {
    const createdChallenge = await challengesStore.createChallenge({
      hashtag: hashtag.value,
      endDate: endDate.value,
      material: material.value,
    });
    await router.push(`/challenges/${createdChallenge.challengeId}`);
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <main class="page-shell challenge-create-view">
    <div>
      <RouterLink class="back-pill" to="/challenges">
        <span class="icon icon--18" data-icon="arrow_back" aria-hidden="true"></span>
        <span>Tornar a Reptes</span>
      </RouterLink>
    </div>

    <div class="challenge-create-layout">
      <section class="ds-card challenge-create-card">
        <header class="challenge-create-header">
          <span class="challenge-create-role">
            <span class="icon icon--16" data-icon="admin_panel_settings" aria-hidden="true"></span>
            <span>Acció d'administrador</span>
          </span>
          <h1 class="challenge-create-title">Crear repte</h1>
          <p class="challenge-create-intro">
            Defineix el hashtag oficial, la data límit de participació i el material associat al
            repte.
          </p>
        </header>

        <div v-if="errorMessage" class="ds-alert ds-alert--error">
          <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
          <span role="alert">{{ errorMessage }}</span>
        </div>

        <form class="challenge-create-form" @submit.prevent="handleCreateChallenge">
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
                placeholder="#ExempleRepte"
                aria-describedby="hashtag-hint"
                required
              />
            </div>
            <span id="hashtag-hint" class="ds-hint">Ha de començar per # i no contenir espais.</span>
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
            <RouterLink class="ds-btn ds-btn--outline" to="/challenges">Cancel·lar</RouterLink>
            <button type="submit" class="ds-btn ds-btn--primary" :disabled="isSubmitting">
              <span class="icon icon--18" data-icon="add" aria-hidden="true"></span>
              {{ isSubmitting ? 'Creant repte...' : 'Crear repte' }}
            </button>
          </div>
        </form>
      </section>

      <aside class="challenge-preview">
        <article class="challenge-preview__card">
          <div class="challenge-preview__header">
            <span class="challenge-preview__eyebrow">Previsualització a Reptes</span>
            <span class="ds-badge ds-badge--pill challenge-preview__live">En directe</span>
          </div>

          <div class="challenge-preview__main">
            <div class="challenge-preview__art">
              <div class="challenge-preview__art-top">
                <span class="challenge-preview__material">{{ previewMaterial }}</span>
                <span class="challenge-preview__edition">12-24H</span>
              </div>
              <div class="challenge-preview__art-bottom">
                <span class="challenge-preview__brand">Prohima · Monodosis</span>
                <svg
                  class="challenge-preview__sachet"
                  width="32"
                  height="40"
                  viewBox="0 0 48 60"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="44" height="56" rx="8" stroke="currentColor" stroke-width="2.5"></rect>
                  <line x1="9" y1="10" x2="15" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
                  <line x1="20" y1="10" x2="28" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
                  <line x1="33" y1="10" x2="39" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
                  <line x1="2" y1="17" x2="46" y2="17" stroke="currentColor" stroke-width="1.5"></line>
                </svg>
              </div>
            </div>

            <div class="challenge-preview__text">
              <h2>{{ previewHashtag }}</h2>
              <p>Repte actiu per a vídeos a YouTube etiquetats amb aquest hashtag oficial.</p>
            </div>
          </div>

          <div class="challenge-preview__footer">
            <div class="challenge-preview__meta">
              <span class="challenge-preview__meta-item">
                <span class="icon icon--16" data-icon="calendar_today" aria-hidden="true"></span>
                <span>{{ previewDeadline }}</span>
              </span>
              <span class="challenge-preview__meta-item">
                <span class="icon icon--16" data-icon="videocam" aria-hidden="true"></span>
                <span>0</span>
              </span>
            </div>
            <span class="challenge-preview__pill">Veure classificació</span>
          </div>
        </article>
      </aside>
    </div>
  </main>
</template>
