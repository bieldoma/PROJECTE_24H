<script setup>
defineProps({
  challenge: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <article class="challenge-card">
    <h3>{{ challenge.hashtag }}</h3>
    <p>Material: {{ challenge.material }}</p>
    <p>Data límit: {{ challenge.endDate }}</p>
    <RouterLink :to="`/challenges/${challenge.challengeId}`">Veure classificació</RouterLink>
  </article>
</template>
