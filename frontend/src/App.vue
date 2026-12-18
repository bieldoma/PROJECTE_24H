<script setup>
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <AppHeader v-if="route?.name !== 'login'" />
  <h1 class="sr-only">Projecte 24H</h1>
  <RouterView />
</template>
