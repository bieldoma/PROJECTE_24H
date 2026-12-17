<script setup>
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
  <section class="challenge-create-view">
    <h2>Crear repte</h2>

    <form @submit.prevent="handleCreateChallenge">
      <label for="challenge-hashtag">Hashtag</label>
      <input id="challenge-hashtag" v-model="hashtag" type="text" required />

      <label for="challenge-end-date">Data límit</label>
      <input id="challenge-end-date" v-model="endDate" type="date" required />

      <label for="challenge-material">Material</label>
      <select id="challenge-material" v-model="material" required>
        <option value="" disabled>Tria un material</option>
        <option v-for="item in challengesStore.materials" :key="item" :value="item">{{ item }}</option>
      </select>

      <button type="submit">Crear repte</button>
    </form>

    <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
  </section>
</template>
