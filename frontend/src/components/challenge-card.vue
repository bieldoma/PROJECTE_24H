<script setup>
defineProps({
  challenge: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <article class="challenge-card card">
    <header class="challenge-card-header">
      <span class="badge challenge-material-badge">Material: {{ challenge.material }}</span>
      <h3 class="challenge-card-title">{{ challenge.hashtag }}</h3>
    </header>
    <div class="challenge-card-meta">
      <svg
        class="challenge-card-icon"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <rect x="2.5" y="4.5" width="15" height="13" rx="2" stroke="currentColor" stroke-width="1.5" />
        <path d="M6 3v3M14 3v3M2.5 8.5h15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
      <p class="challenge-card-date">Data límit: {{ challenge.endDate }}</p>
    </div>
    <footer class="challenge-card-footer">
      <RouterLink
        :to="`/challenges/${challenge.challengeId}`"
        class="challenge-card-link"
      >Veure classificació<svg
        class="challenge-card-link-icon"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 10h11M11 6l4 4-4 4"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg></RouterLink>
    </footer>
  </article>
</template>
