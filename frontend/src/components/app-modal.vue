<script setup>
import { onMounted, onUnmounted, ref } from 'vue';

defineProps({
  title: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['close']);

const dialog = ref(null);

// EL OVERLAY CIERRA SOLO CUANDO EL CLIC NO VIENE DEL CONTENIDO DEL MODAL.
function handleOverlayClick(event) {
  if (event.target === event.currentTarget) {
    emit('close');
  }
}

function handleEscapeKey(event) {
  if (event.key === 'Escape') {
    emit('close');
  }
}

onMounted(function focusDialogOnMount() {
  document.addEventListener('keydown', handleEscapeKey);
  if (dialog.value) {
    dialog.value.focus();
  }
});

onUnmounted(function removeEscapeListenerOnUnmount() {
  document.removeEventListener('keydown', handleEscapeKey);
});
</script>

<template>
  <div
    class="app-modal"
    role="dialog"
    aria-modal="true"
    :aria-label="title"
    @click="handleOverlayClick"
  >
    <div ref="dialog" class="app-modal__dialog" tabindex="-1">
      <header class="app-modal__header">
        <h2 class="app-modal__title">{{ title }}</h2>
        <button
          type="button"
          class="app-modal__close"
          aria-label="Tancar"
          @click="$emit('close')"
        >×</button>
      </header>
      <div class="app-modal__body"><slot /></div>
      <div class="app-modal__footer"><slot name="footer" /></div>
    </div>
  </div>
</template>

<style scoped>
.app-modal {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
  background: rgba(16, 36, 63, 0.55);
}

.app-modal__dialog {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  padding: var(--space-xl);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-lg);
}

.app-modal__dialog:focus {
  outline: none;
}

.app-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}

.app-modal__title {
  margin: 0;
  color: var(--navy);
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  line-height: 32px;
}

.app-modal__close {
  flex: none;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--on-surface-variant);
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
}

.app-modal__close:hover {
  background: var(--surface-container);
  color: var(--navy);
}

.app-modal__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.app-modal__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-md);
}
</style>
