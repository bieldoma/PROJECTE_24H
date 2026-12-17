<script setup>
import { useAuthStore } from '../stores/auth.store.js';

const authStore = useAuthStore();

function handleLogout() {
  authStore.logout();
}
</script>

<template>
  <header class="app-header">
    <nav aria-label="Navegació principal">
      <RouterLink to="/challenges">Reptes</RouterLink>
      <RouterLink to="/companies">Empreses</RouterLink>
      <RouterLink v-if="authStore.isAdmin" to="/challenges/new">Crear repte</RouterLink>
      <RouterLink v-else to="/login">Iniciar sessió</RouterLink>
      <button v-if="authStore.isAdmin" type="button" @click="handleLogout">Tancar sessió</button>
    </nav>
  </header>
</template>
