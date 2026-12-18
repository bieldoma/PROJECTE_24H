<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCompaniesStore } from '../stores/companies.store.js';
import '../assets/challenge-create.css';

const companiesStore = useCompaniesStore();
const route = useRoute();
const router = useRouter();

const companyId = String(route?.params?.companyId ?? '');
const isEditMode = companyId !== '';

const companyIdField = ref(companyId);
const name = ref('');
const handle = ref('');
const description = ref('');
const thumbnailUrl = ref('');
const errorMessage = ref('');
const loadError = ref('');
const requiredFieldError = ref(false);
const isSubmitting = ref(false);

const cancelTarget = computed(function cancelTargetValue() {
  if (isEditMode) {
    return `/companies/${companyId}`;
  }

  return '/companies';
});

const submitLabel = computed(function submitLabelValue() {
  if (isSubmitting.value) {
    return 'Desant empresa...';
  }
  if (isEditMode) {
    return 'Desar canvis';
  }

  return 'Crear empresa';
});

onMounted(async function loadCompanyOnMount() {
  if (!isEditMode) {
    return;
  }

  await companiesStore.fetchCompany(companyId);
  loadError.value = companiesStore.error;
  const company = companiesStore.currentCompany;
  if (company !== null) {
    name.value = company.name ?? '';
    handle.value = company.handle ?? '';
    description.value = company.description ?? '';
    thumbnailUrl.value = company.thumbnailUrl ?? '';
  }
});

function hasValidRequiredFields() {
  return companyIdField.value.trim() !== '' && name.value.trim() !== '';
}

async function handleSubmitCompany() {
  errorMessage.value = '';
  requiredFieldError.value = false;

  if (!hasValidRequiredFields()) {
    requiredFieldError.value = true;
    errorMessage.value = 'Revisa les dades introduïdes: cal indicar el canal i el nom de l’empresa.';
    return;
  }

  isSubmitting.value = true;

  const editableData = {
    name: name.value,
    handle: handle.value,
    description: description.value,
    thumbnailUrl: thumbnailUrl.value,
  };

  try {
    let targetCompanyId = companyId;
    if (isEditMode) {
      await companiesStore.updateCompany(companyId, editableData);
    } else {
      const createdCompany = await companiesStore.createCompany({
        companyId: companyIdField.value,
        ...editableData,
      });
      targetCompanyId = createdCompany.companyId;
    }
    await router.push(`/companies/${targetCompanyId}`);
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <main class="page-shell company-form-view">
    <div>
      <RouterLink class="back-pill" :to="cancelTarget">
        <span class="icon icon--18" data-icon="arrow_back" aria-hidden="true"></span>
        <span v-if="isEditMode">Tornar a l'empresa</span>
        <span v-else>Tornar a Empreses</span>
      </RouterLink>
    </div>

    <section class="ds-card challenge-create-card">
      <header class="challenge-create-header">
        <span class="ds-badge ds-badge--pill">Acció d'administrador</span>
        <h1 v-if="isEditMode" class="challenge-create-title">Editar empresa</h1>
        <h1 v-else class="challenge-create-title">Crear empresa</h1>
        <p v-if="isEditMode" class="challenge-create-intro">
          Modifica el nom, l'handle, la descripció i la miniatura de l'empresa.
        </p>
        <p v-else class="challenge-create-intro">
          Dona d'alta un canal de YouTube com a empresa amb les seves dades.
        </p>
      </header>

      <div v-if="errorMessage" class="ds-alert ds-alert--error">
        <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
        <span role="alert">{{ errorMessage }}</span>
      </div>
      <div v-else-if="loadError" class="ds-alert ds-alert--error">
        <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
        <span role="alert">{{ loadError }}</span>
      </div>

      <form class="challenge-create-form" @submit.prevent="handleSubmitCompany">
        <div class="ds-field">
          <label class="ds-label" for="company-id">Canal de YouTube</label>
          <input
            id="company-id"
            v-model="companyIdField"
            class="ds-input ds-input--soft"
            :class="{ 'ds-input--invalid': requiredFieldError }"
            type="text"
            placeholder="Identificador del canal de YouTube"
            :readonly="isEditMode"
            required
          />
          <span v-if="isEditMode" class="ds-hint">El canal de YouTube no es pot modificar.</span>
        </div>

        <div class="ds-field">
          <label class="ds-label" for="company-name">Nom</label>
          <input
            id="company-name"
            v-model="name"
            class="ds-input ds-input--soft"
            :class="{ 'ds-input--invalid': requiredFieldError }"
            type="text"
            placeholder="Nom de l'empresa"
            required
          />
          <span v-if="requiredFieldError" class="challenge-field-error" role="alert"
            >Cal indicar el canal i el nom de l'empresa.</span
          >
        </div>

        <div class="ds-field">
          <label class="ds-label" for="company-handle">Handle</label>
          <input
            id="company-handle"
            v-model="handle"
            class="ds-input ds-input--soft"
            type="text"
            placeholder="@empresa"
          />
        </div>

        <div class="ds-field">
          <label class="ds-label" for="company-description">Descripció</label>
          <textarea
            id="company-description"
            v-model="description"
            class="ds-input ds-input--soft"
            rows="3"
            placeholder="Descripció de l'empresa"
          ></textarea>
        </div>

        <div class="ds-field">
          <label class="ds-label" for="company-thumbnail-url">URL de la miniatura</label>
          <input
            id="company-thumbnail-url"
            v-model="thumbnailUrl"
            class="ds-input ds-input--soft"
            type="text"
            placeholder="https://exemple.test/miniatura.png"
          />
        </div>

        <div class="challenge-create-actions">
          <RouterLink class="ds-btn ds-btn--outline" :to="cancelTarget">Cancel·lar</RouterLink>
          <button type="submit" class="ds-btn ds-btn--primary" :disabled="isSubmitting">
            <span class="icon icon--18" data-icon="save" aria-hidden="true"></span>
            {{ submitLabel }}
          </button>
        </div>
      </form>
    </section>
  </main>
</template>
