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
      <RouterLink to="/challenges" class="brand" aria-label="Projecte 24H">
        <span class="brand-mark" aria-hidden="true">24H</span>
        <span class="brand-text" aria-hidden="true">Projecte 24H</span>
      </RouterLink>
      <RouterLink to="/challenges">Reptes</RouterLink>
      <RouterLink to="/companies">Empreses</RouterLink>
      <RouterLink v-if="authStore.isAdmin" to="/dashboard">Panell</RouterLink>
      <RouterLink v-if="authStore.isAdmin" to="/challenges/new">Crear repte</RouterLink>
      <RouterLink v-else to="/login">Iniciar sessió</RouterLink>
      <button v-if="authStore.isAdmin" type="button" @click="handleLogout">Tancar sessió</button>
    </nav>
  </header>
</template>
