<script setup>
import '../assets/challenge-create.css';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useChallengesStore } from '../stores/challenges.store.js';

const challengesStore = useChallengesStore();
const router = useRouter();

const hashtag = ref('');
const endDate = ref('');
const material = ref('');
const errorMessage = ref('');

onMounted(function loadMaterialsOnMount() {
  challengesStore.fetchMaterials();
});

async function handleCreateChallenge() {
  errorMessage.value = '';

  try {
    const createdChallenge = await challengesStore.createChallenge({
      hashtag: hashtag.value,
      endDate: endDate.value,
      material: material.value,
    });
    await router.push(`/challenges/${createdChallenge.challengeId}`);
  } catch (error) {
    errorMessage.value = error.message;
  }
}
</script>

<template>
  <section class="page challenge-create-view">
    <div class="challenge-create-shell">
      <RouterLink class="back-link" to="/challenges">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2z" />
        </svg>
        <span>Tornar a Reptes</span>
      </RouterLink>

      <section class="card challenge-create-card">
        <header class="challenge-create-header">
          <span class="badge">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" />
            </svg>
            <span>Acció d'administrador</span>
          </span>
          <h1>Crear repte</h1>
          <p class="challenge-create-intro">
            Defineix el hashtag oficial, la data límit de participació i el material associat al repte.
          </p>
        </header>

        <form class="challenge-create-form" @submit.prevent="handleCreateChallenge">
          <div class="field">
            <label for="challenge-hashtag">
              <svg class="field-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20 10V8h-4V4h-2v4h-4V4H8v4H4v2h4v4H4v2h4v4h2v-4h4v4h2v-4h4v-2h-4v-4h4zm-6 4h-4v-4h4v4z" />
              </svg>
              <span>Hashtag</span>
            </label>
            <input id="challenge-hashtag" v-model="hashtag" class="input" type="text" placeholder="#ExempleRepte" required />
          </div>

          <div class="field">
            <label for="challenge-end-date">
              <svg class="field-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM5 8V6h14v2H5z" />
              </svg>
              <span>Data límit</span>
            </label>
            <input id="challenge-end-date" v-model="endDate" class="input" type="date" required />
          </div>

          <div class="field">
            <label for="challenge-material">
              <svg class="field-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="m12 2-10 5 10 5 10-5-10-5zm0 7.53L4.53 7 12 4.47 19.47 7 12 9.53zM2 17l10 5 10-5-10-5-10 5zm2-.53 8 4 8-4-8-4-8 4z" />
              </svg>
              <span>Material</span>
            </label>
            <select id="challenge-material" v-model="material" class="select" required>
              <option value="" disabled>Tria un material</option>
              <option v-for="item in challengesStore.materials" :key="item" :value="item">{{ item }}</option>
            </select>
          </div>

          <div class="challenge-create-actions">
            <RouterLink class="btn btn-secondary" to="/challenges">Cancel·lar</RouterLink>
            <button class="btn btn-primary" type="submit">Crear repte</button>
          </div>
        </form>

        <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
      </section>
    </div>
  </section>
</template>
