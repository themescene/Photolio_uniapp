<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue'

const root = ref<HTMLElement | null>(null)
const compact = ref(false)

async function measure() {
  compact.value = false
  await nextTick()
  const page = root.value?.closest('.folio-page')
  const site = root.value?.closest('.folio-site')
  if (page && site) {
    const header = site.querySelector('.folio-bar')?.getBoundingClientRect().height ?? 0
    compact.value = page.getBoundingClientRect().height > site.clientHeight - header + 2
  }
}

onMounted(() => {
  window.addEventListener('resize', measure)
  void measure()
  void document.fonts.ready.then(measure)
})
onUnmounted(() => window.removeEventListener('resize', measure))
</script>

<template>
  <div ref="root" class="photolio-media">
    <div class="photolio-trust">
      <p class="trust-kicker">Designed for continuity</p>
      <img class="trust-diagram" :src="'/folio-photolio/storage.svg'"
        alt="Memories connected to cloud storage and a separate encrypted local backup" @load="measure" />
      <details v-if="compact" class="trust-details">
        <summary>Storage details</summary>
        <div class="trust-labels"><span>01 / Cloud + local</span><span>02 / Encrypted transfer</span><span>03 / Portable originals</span></div>
      </details>
      <div v-else class="trust-labels"><span>01 / Cloud + local</span><span>02 / Encrypted transfer</span><span>03 / Portable originals</span></div>
    </div>
  </div>
</template>

<style scoped>
.photolio-media { position: relative; min-width: 0; height: 100%; min-height: 280px; display: flex; flex-direction: column; justify-content: center; overflow: hidden; }
.photolio-trust { background: var(--tone); color: var(--ground); padding: clamp(20px, 3vw, 45px); border: 1px solid var(--case-line); }
.trust-kicker { font: 600 11.5px/1.35 var(--folio-sans); text-transform: uppercase; letter-spacing: .12em; }
.trust-diagram { width: 100%; display: block; margin-block: 15px; }
.trust-labels { display: grid; gap: 8px; font: 500 12.5px/1.55 var(--folio-sans); font-variant-numeric: tabular-nums; }
.trust-labels span { border-top: 1px solid var(--case-line); padding-top: 8px; }
.trust-details { border-top: 1px solid var(--case-line); padding-top: 8px; font: 500 12.5px/1.55 var(--folio-sans); }
.trust-details summary { cursor: pointer; }
.trust-details .trust-labels { margin-top: 8px; }
@media (orientation: portrait) { .photolio-media { min-height: 300px; height: auto; } }
@media (orientation: landscape) and (max-height: 850px) { .trust-diagram { max-height: 42dvh; object-fit: contain; } }
</style>
