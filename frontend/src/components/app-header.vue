<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store.js';

const authStore = useAuthStore();
const router = useRouter();

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner">
      <div class="app-header__left">
        <RouterLink to="/challenges" class="brand" aria-label="Prohima 12-24H">
          <img class="brand-logo" src="/prohima-logo.png" alt="" aria-hidden="true" />
          <span class="brand-name" aria-hidden="true">prohima</span>
          <span class="brand-badge" aria-hidden="true">12-24H</span>
        </RouterLink>
        <nav aria-label="Navegació principal">
          <RouterLink to="/challenges" class="nav-link">Reptes</RouterLink>
          <RouterLink to="/companies" class="nav-link">Empreses</RouterLink>
          <RouterLink v-if="authStore.isAdmin" to="/dashboard" class="nav-link">Panell</RouterLink>
          <RouterLink v-if="authStore.isAdmin" to="/admins" class="nav-link">Administradors</RouterLink>
        </nav>
      </div>
      <div class="app-header__actions">
        <RouterLink
          v-if="authStore.isAdmin"
          to="/challenges/new"
          class="ds-btn ds-btn--primary ds-btn--header"
        ><span class="icon icon--18" data-icon="add" aria-hidden="true"></span>Crear repte</RouterLink>
        <RouterLink v-else to="/login" class="ds-btn ds-btn--outline ds-btn--header"><span class="icon icon--18" data-icon="login" aria-hidden="true"></span>Iniciar sessió</RouterLink>
        <button
          v-if="authStore.isAdmin"
          type="button"
          class="ds-btn ds-btn--outline ds-btn--header"
          @click="handleLogout"
        >
          <span class="icon icon--18" data-icon="logout" aria-hidden="true"></span>Tancar sessió
        </button>
      </div>
    </div>
  </header>
</template>
