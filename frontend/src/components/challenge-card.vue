<script setup>
import { computed } from 'vue';

const props = defineProps({
  challenge: {
    type: Object,
    required: true,
  },
  index: {
    type: Number,
    default: 0,
  },
});

function normalizedMaterial() {
  return String(props.challenge?.material ?? '').toLowerCase();
}

const variant = computed(function variantValue() {
  return props.index % 4;
});

const materialLabel = computed(function materialLabelValue() {
  const material = props.challenge?.material || 'Material';
  const key = normalizedMaterial();
  if (key.includes('paper')) {
    return 'Paper barrera';
  }
  if (key.includes('teixit') || key.includes('tovallo')) {
    return 'Teixit biodegradable';
  }
  return material;
});

const brandLine = computed(function brandLineValue() {
  const key = normalizedMaterial();
  if (key.includes('paper')) {
    return 'Prohima · Sense alumini';
  }
  if (key.includes('teixit') || key.includes('tovallo')) {
    return 'Prohima · Tovalloletes';
  }
  if (key.includes('mono') || key.includes('pe')) {
    return 'Prohima · Farmàcia';
  }
  if (props.index === 5) {
    return 'Prohima · Validació';
  }
  if (key.includes('film') || key.includes('pp')) {
    return props.index >= 4 ? 'Prohima · Validació' : 'Prohima · Monodosis';
  }
  return 'Prohima · Monodosis';
});

const description = computed(function descriptionValue() {
  if (props.challenge?.description) {
    return props.challenge.description;
  }
  const material = props.challenge?.material || 'material reciclable';
  const key = normalizedMaterial();
  if (key.includes('film') || key.includes('pp')) {
    return 'Envasat flexible amb film reciclable PP per a mostres de cosmètica i farmàcia.';
  }
  if (key.includes('paper')) {
    return "Proves de paper barrera sense alumini per a dosis individuals d'alta protecció.";
  }
  if (key.includes('teixit') || key.includes('tovallo')) {
    return 'Tovalloletes impregnades en teixit no teixit biodegradable per a ús higiènic.';
  }
  if (key.includes('mono') || key.includes('pe')) {
    return 'Envasat en sala neta ISO 8 amb monomaterial PE per a productes de parafarmàcia.';
  }
  return `Repte de vídeo a YouTube amb vídeos etiquetats amb el hashtag oficial i material ${material}.`;
});

const videoCount = computed(function videoCountValue() {
  return props.challenge?.videoCount ?? props.challenge?.videosCount ?? 0;
});

const formattedDate = computed(function formattedDateValue() {
  const endDate = String(props.challenge?.endDate ?? '');
  const parts = endDate.slice(0, 10).split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0].slice(2)}`;
  }
  return endDate;
});

const hashtagForFilter = computed(function hashtagForFilterValue() {
  return String(props.challenge?.hashtag ?? '').toLowerCase();
});
</script>

<template>
  <article
    class="challenge-card"
    :class="'challenge-card--v' + variant"
    :data-hashtag="hashtagForFilter"
  >
    <div class="challenge-card__top">
      <div class="challenge-card__artwork">
        <div class="challenge-card__artwork-top">
          <span class="challenge-card__material">{{ materialLabel }}</span>
          <span class="challenge-card__edition">12-24H</span>
        </div>
        <div class="challenge-card__artwork-bottom">
          <span class="challenge-card__brand">{{ brandLine }}</span>
          <svg
            class="challenge-card__sachet"
            width="28"
            height="36"
            viewBox="0 0 48 60"
            fill="none"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="44" height="56" rx="8" stroke="currentColor" stroke-width="2.5"></rect>
            <line x1="9" y1="10" x2="15" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
            <line x1="20" y1="10" x2="28" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
            <line x1="33" y1="10" x2="39" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"></line>
            <line x1="2" y1="17" x2="46" y2="17" stroke="currentColor" stroke-width="1.5"></line>
          </svg>
        </div>
      </div>

      <div class="challenge-card__body">
        <h2 class="challenge-card__title">{{ challenge.hashtag }}</h2>
        <p class="challenge-card__description">{{ description }}</p>
        <span class="sr-only">Material: {{ challenge.material }}</span>
        <span class="sr-only">Data límit: {{ challenge.endDate }}</span>
      </div>
    </div>

    <footer class="challenge-card__footer">
      <div class="challenge-card__meta">
        <span class="challenge-card__meta-item">
          <span class="icon icon--16" data-icon="calendar_today" aria-hidden="true"></span>
          <span>{{ formattedDate }}</span>
        </span>
        <span class="challenge-card__meta-item">
          <span class="icon icon--16" data-icon="videocam" aria-hidden="true"></span>
          <span>{{ videoCount }}</span>
        </span>
      </div>
      <RouterLink :to="`/challenges/${challenge.challengeId}`" class="challenge-card__link"
        >Veure classificació</RouterLink
      >
    </footer>
  </article>
</template>
