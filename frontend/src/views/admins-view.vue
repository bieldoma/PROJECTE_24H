<script setup>
import { onMounted, ref } from 'vue';
import AppModal from '../components/app-modal.vue';
import { useAdminsStore } from '../stores/admins.store.js';
import { useAuthStore } from '../stores/auth.store.js';
import '../assets/admins.css';

const adminsStore = useAdminsStore();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const adminToDelete = ref(null);
const deleteError = ref('');

onMounted(function loadAdminsOnMount() {
  adminsStore.fetchAdmins();
});

// LA COMPARACIÓN IGNORA MAYÚSCULAS: el correo guardado en la sesión puede tener otra casing.
function isOwnAdmin(admin) {
  return admin.email.trim().toLowerCase() === authStore.email.trim().toLowerCase();
}

function handleCreateAdmin() {
  adminsStore.createAdmin(email.value, password.value);
}

function openDeleteModal(admin) {
  adminToDelete.value = admin;
  deleteError.value = '';
}

function closeDeleteModal() {
  adminToDelete.value = null;
  deleteError.value = '';
}

// LA STORE YA RECARGA LA LISTA: aquí solo se lee su error para mostrarlo dentro del modal.
async function confirmDeleteAdmin() {
  deleteError.value = '';
  const admin = adminToDelete.value;
  if (admin === null) {
    return;
  }

  await adminsStore.deleteAdmin(admin.userId);
  if (adminsStore.error !== '') {
    deleteError.value = adminsStore.error;
    return;
  }
  closeDeleteModal();
}
</script>

<template>
  <main class="page-shell admins-view">
    <section class="ds-card admins-card">
      <header class="admins-header">
        <h1 class="admins-title">Administradors</h1>
        <p class="ds-hint">Afegeix i elimina administradors.</p>
      </header>

      <div v-if="adminsStore.error" class="ds-alert ds-alert--error">
        <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
        <span role="alert">{{ adminsStore.error }}</span>
      </div>

      <form class="admins-form" @submit.prevent="handleCreateAdmin">
        <div class="ds-field">
          <label class="ds-label" for="admin-email">Correu electrònic</label>
          <input
            id="admin-email"
            v-model="email"
            class="ds-input ds-input--soft"
            type="email"
            placeholder="nou@exemple.com"
            required
          />
        </div>
        <div class="ds-field">
          <label class="ds-label" for="admin-password">Contrasenya</label>
          <input
            id="admin-password"
            v-model="password"
            class="ds-input ds-input--soft"
            type="password"
            placeholder="Mínim 8 caràcters"
            required
          />
        </div>
        <button type="submit" class="ds-btn ds-btn--primary">
          <span class="icon icon--18" data-icon="person_add" aria-hidden="true"></span>
          Crear administrador
        </button>
      </form>
    </section>

    <section class="ds-card admins-card">
      <h2 class="admins-list__title">Administradors registrats</h2>

      <ul v-if="adminsStore.admins.length > 0" class="admins-list">
        <li v-for="admin in adminsStore.admins" :key="admin.userId" class="admins-list__item">
          <span class="admins-list__email">{{ admin.email }}</span>
          <button
            type="button"
            class="ds-btn ds-btn--outline admins-list__delete"
            :disabled="isOwnAdmin(admin)"
            @click="openDeleteModal(admin)"
          >
            Eliminar
          </button>
        </li>
      </ul>
      <div v-else class="ds-empty">
        <p class="ds-empty__title">No hi ha administradors.</p>
      </div>
    </section>
  </main>

  <app-modal v-if="adminToDelete" title="Eliminar administrador" @close="closeDeleteModal">
    <p class="admins-delete-modal__message">
      Vols eliminar l'administrador <strong>{{ adminToDelete.email }}</strong>?
    </p>
    <div v-if="deleteError" class="ds-alert ds-alert--error admins-delete-modal__error">
      <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
      <span role="alert">{{ deleteError }}</span>
    </div>
    <template #footer>
      <button type="button" class="ds-btn ds-btn--outline" @click="closeDeleteModal">
        Cancel·lar
      </button>
      <button type="button" class="ds-btn ds-btn--primary" @click="confirmDeleteAdmin">
        Eliminar
      </button>
    </template>
  </app-modal>
</template>

<style scoped>
.admins-delete-modal__message {
  line-height: 24px;
}

.admins-delete-modal__error {
  margin-top: var(--space-md);
}
</style>
