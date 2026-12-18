<script setup>
import { computed } from 'vue';

const props = defineProps({
  company: {
    type: Object,
    required: true,
  },
  index: {
    type: Number,
    default: 0,
  },
});

const variant = computed(function variantValue() {
  return props.index % 3;
});

const initials = computed(function initialsValue() {
  const name = String(props.company?.name ?? '').trim();
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return '?';
  }
  return `${words[0].charAt(0)}${(words[1] || '').charAt(0)}`.toUpperCase();
});
</script>

<template>
  <article class="company-card" :class="'company-card--v' + variant">
    <div class="company-card__panel">
      <div class="company-card__panel-top">
        <div class="company-card__avatar">
          <img v-if="company.thumbnailUrl" :src="company.thumbnailUrl" :alt="company.name" />
          <span v-else class="company-card__initials" aria-hidden="true">{{ initials }}</span>
        </div>
        <span class="company-card__edition">12-24H</span>
      </div>

      <div class="company-card__identity">
        <h2 class="company-card__name">
          <RouterLink :to="`/companies/${company.companyId}`">{{ company.name }}</RouterLink>
        </h2>
        <p v-if="company.handle" class="company-card__handle">{{ company.handle }}</p>
      </div>
    </div>

    <div class="company-card__bottom">
      <p v-if="company.description" class="company-card__description">{{ company.description }}</p>
      <p v-else class="company-card__description company-card__description--muted">
        Empresa participant en els reptes de vídeo 12-24H.
      </p>
      <RouterLink class="company-card__link" :to="`/companies/${company.companyId}`"
        >Veure fitxa</RouterLink
      >
    </div>
  </article>
</template>
