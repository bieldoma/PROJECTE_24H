<script setup>
import { onMounted, ref } from 'vue';
import AppModal from './app-modal.vue';
import { useChallengesStore } from '../stores/challenges.store.js';

const props = defineProps({
  challenge: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['close', 'saved']);

const challengesStore = useChallengesStore();

const hashtag = ref(String(props.challenge.hashtag ?? ''));
const endDate = ref(String(props.challenge.endDate ?? '').slice(0, 10));
const material = ref(String(props.challenge.material ?? ''));
const errorMessage = ref('');

onMounted(async function loadMaterialsOnMount() {
  await challengesStore.fetchMaterials();
});

async function handleSave() {
  errorMessage.value = '';

  try {
    await challengesStore.updateChallenge(props.challenge.challengeId, {
      hashtag: hashtag.value,
      endDate: endDate.value,
      material: material.value,
    });
    emit('saved');
  } catch (error) {
    errorMessage.value = `No s'ha pogut desar el repte: ${error.message}`;
  }
}
</script>

<template>
  <app-modal :title="'Editar repte'" @close="$emit('close')">
    <form id="challenge-edit-modal-form" class="challenge-modal-form" @submit.prevent="handleSave">
      <div v-if="errorMessage" class="ds-alert ds-alert--error">
        <span role="alert">{{ errorMessage }}</span>
      </div>

      <div class="ds-field">
        <label class="ds-label" for="challenge-modal-hashtag">Hashtag</label>
        <input
          id="challenge-modal-hashtag"
          v-model="hashtag"
          class="ds-input ds-input--soft"
          type="text"
          required
        />
      </div>

      <div class="ds-field">
        <label class="ds-label" for="challenge-modal-end-date">Data límit</label>
        <input
          id="challenge-modal-end-date"
          v-model="endDate"
          class="ds-input ds-input--soft"
          type="date"
          required
        />
      </div>

      <div class="ds-field">
        <label class="ds-label" for="challenge-modal-material">Material</label>
        <select id="challenge-modal-material" v-model="material" class="ds-select" required>
          <option value="" disabled>Tria un material</option>
          <option v-for="item in challengesStore.materials" :key="item" :value="item">
            {{ item }}
          </option>
        </select>
      </div>
    </form>

    <template #footer>
      <button type="button" class="ds-btn ds-btn--outline" @click="$emit('close')">Cancel·lar</button>
      <button type="submit" form="challenge-edit-modal-form" class="ds-btn ds-btn--primary">Desar canvis</button>
    </template>
  </app-modal>
</template>

<style scoped>
.challenge-modal-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}
</style>
