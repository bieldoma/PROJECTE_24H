<script setup>
import { ref } from 'vue';
import AppModal from './app-modal.vue';
import { useChallengesStore } from '../stores/challenges.store.js';

const props = defineProps({
  challenge: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['close', 'deleted']);

const challengesStore = useChallengesStore();
const errorMessage = ref('');

async function handleDelete() {
  errorMessage.value = '';

  try {
    await challengesStore.deleteChallenge(props.challenge.challengeId);
    emit('deleted');
  } catch (error) {
    errorMessage.value = `No s'ha pogut eliminar el repte: ${error.message}`;
  }
}
</script>

<template>
  <app-modal :title="'Eliminar repte'" @close="$emit('close')">
    <p class="challenge-delete-modal__text">
      Vols eliminar el repte <strong>{{ challenge.hashtag }}</strong>? Aquesta acció no es pot desfer.
    </p>

    <div v-if="errorMessage" class="ds-alert ds-alert--error">
      <span role="alert">{{ errorMessage }}</span>
    </div>

    <template #footer>
      <button type="button" class="ds-btn ds-btn--outline" @click="$emit('close')">Cancel·lar</button>
      <button type="button" class="ds-btn ds-btn--primary challenge-delete-modal__confirm" @click="handleDelete">
        Eliminar
      </button>
    </template>
  </app-modal>
</template>

<style scoped>
.challenge-delete-modal__text {
  margin: 0;
  color: var(--on-surface);
  font-family: var(--font-body);
  font-size: 16px;
  line-height: 24px;
}

.challenge-delete-modal__confirm {
  background: var(--error);
  color: var(--on-error);
}

.challenge-delete-modal__confirm:hover:not(:disabled) {
  background: var(--navy);
}
</style>
