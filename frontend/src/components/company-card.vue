<script setup>
defineProps({
  company: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <article class="company-card card">
    <header class="company-card__header">
      <div class="company-card__avatar">
        <img v-if="company.thumbnailUrl" :src="company.thumbnailUrl" :alt="company.name" />
        <span v-else class="company-card__initials" aria-hidden="true">
          {{ company.name.charAt(0).toUpperCase() }}{{ (company.name.split(' ')[1] || '').charAt(0).toUpperCase() }}
        </span>
      </div>
      <div class="company-card__identity">
        <h2 class="company-card__name">
          <RouterLink :to="`/companies/${company.companyId}`">{{ company.name }}</RouterLink>
        </h2>
        <p v-if="company.handle" class="company-card__handle">{{ company.handle }}</p>
      </div>
    </header>
    <p v-if="company.description" class="company-card__description">{{ company.description }}</p>
  </article>
</template>
