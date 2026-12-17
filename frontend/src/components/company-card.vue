<script setup>
defineProps({
  company: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <article class="company-card">
    <img v-if="company.thumbnailUrl" :src="company.thumbnailUrl" :alt="company.name" />
    <h3>{{ company.name }}</h3>
    <p v-if="company.handle">{{ company.handle }}</p>
    <p v-if="company.description">{{ company.description }}</p>
  </article>
</template>
