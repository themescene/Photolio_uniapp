<script lang="ts">
let nextEmblemId = 0
</script>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 27 })
const uid = ++nextEmblemId
const clipId = `folio-emblem-clip-${uid}`
const gradId = `folio-emblem-core-${uid}`
const shadowId = `folio-emblem-shadow-${uid}`
const starPath = 'M25.2 11.4 Q27.0 7.2 29.8 10.6 L36.8 17.2 L47.2 15.2 Q51.8 14.3 50.2 18.8 L47.2 29.0 L53.4 37.2 Q56.2 41.0 51.6 41.8 L42.2 43.8 L38.8 52.6 Q36.8 56.8 34.2 53.4 L27.0 46.8 L16.8 48.8 Q12.2 49.7 13.8 45.2 L16.8 35.0 L10.6 26.8 Q7.8 23.0 12.4 22.2 L21.8 20.2 Z'
</script>

<template>
  <svg class="folio-emblem" :width="size" :height="size" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <defs>
      <filter :id="shadowId" x="-16%" y="-14%" width="132%" height="136%">
        <feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#171914" flood-opacity=".22" />
      </filter>
      <clipPath :id="clipId">
        <path :d="starPath" />
      </clipPath>
      <linearGradient :id="gradId" x1="25" y1="24" x2="39" y2="39" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#a84709" />
        <stop offset=".5" stop-color="#ee8d1b" />
        <stop offset="1" stop-color="#ffe47a" />
      </linearGradient>
    </defs>
    <!-- Die-cut warm cream sticker border -->
    <path :d="starPath" fill="#fffdf7" stroke="#fffdf7" stroke-width="6.4" stroke-linejoin="round" :filter="`url(#${shadowId})`" />
    <!-- Plump rounded clay-faceted blue star -->
    <g :clip-path="`url(#${clipId})`">
      <polygon points="32,32 20,18 27,6" fill="#60aaf2" />
      <polygon points="32,32 27,6 38,16" fill="#1e56b8" />
      <polygon points="32,32 38,16 53,13" fill="#3a7cde" />
      <polygon points="32,32 53,13 49,29" fill="#164196" />
      <polygon points="32,32 49,29 58,42" fill="#1b4da6" />
      <polygon points="32,32 58,42 43,46" fill="#82c2fa" />
      <polygon points="32,32 43,46 37,58" fill="#539ceb" />
      <polygon points="32,32 37,58 26,48" fill="#2562c7" />
      <polygon points="32,32 26,48 11,51" fill="#448be4" />
      <polygon points="32,32 11,51 15,35" fill="#1b4da3" />
      <polygon points="32,32 15,35 6,22" fill="#529ced" />
      <polygon points="32,32 6,22 20,18" fill="#82c1f8" />
    </g>
    <!-- Warm rounded amber hexagonal core -->
    <path d="M33.8 22.8 L39.8 28.6 Q41.0 29.8 40.4 31.3 L38.0 38.1 Q37.4 39.6 35.9 40.0 L28.8 40.8 Q27.2 41.0 26.2 39.7 L22.8 34.0 Q22.0 32.6 22.6 31.1 L25.6 24.8 Q26.2 23.4 27.8 23.1 L32.4 22.5 Z" fill="#8f3b08" />
    <path d="M33.3 25.3 L37.6 29.5 Q38.4 30.3 38.0 31.4 L36.3 36.1 Q35.9 37.2 34.8 37.4 L29.8 38.0 Q28.7 38.1 28.0 37.2 L25.6 33.2 Q25.1 32.2 25.5 31.2 L27.6 26.8 Q28.1 25.8 29.2 25.6 L32.4 25.2 Z" :fill="`url(#${gradId})`" />
    <ellipse cx="32.2" cy="33.1" rx="2.7" ry="3.3" transform="rotate(-12 32.2 33.1)" fill="#591f05" />
    <circle cx="30.8" cy="31.2" r="1.2" fill="#fff7cf" />
  </svg>
</template>

<style scoped>
.folio-emblem {
  display: block;
  flex-shrink: 0;
  transition: transform .4s cubic-bezier(.22, 1.35, .36, 1);
}
</style>
