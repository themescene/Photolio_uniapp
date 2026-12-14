<script setup lang="ts">
import { computed, ref } from 'vue'
import copy from './copy.json'
import ImageWheel from './ImageWheel.vue'
import { projectImages, type PortfolioImage } from './media'

const props = defineProps<{ reels: Record<string, PortfolioImage[]> }>()
const emit = defineEmits<{ navigate: [target: string] }>()
const selected = ref('photolio')
const indexImages: Record<string, PortfolioImage> = {
  miaozhuang: {
    url: '/folio-miaozer/worker-bedroom.webp', title: 'MIAOZER · A worker’s portfolio',
    project: 'miaozhuang', treatment: 'photo', width: 900, height: 675,
  },
  brookline: {
    url: '/folio-big/workflow-first-frame.webp', title: 'BIG · The production desktop',
    project: 'brookline', treatment: 'screen', width: 1000, height: 562,
  },
}
const preview = computed(() => {
  const reel = props.reels[selected.value]
  const cover = indexImages[selected.value]
  if (!cover) return reel
  return selected.value === 'brookline' ? [cover] : [cover, ...reel]
})

const highlights: Record<string, { label: string; target: string }> = {
  photolio: { label: 'Watch the tap', target: 'photolio-theme-1' },
  miaozhuang: { label: 'Inspect the diary', target: 'miaozhuang-film-plan' },
  'xiedao-renaissance': { label: 'Review an edit', target: 'xiedao-renaissance-theme-1' },
  brookline: { label: 'Follow a recording', target: 'brookline-workflow' },
}
</script>

<template>
  <section id="work" tabindex="-1" class="folio-index folio-pad folio-page" data-label="Selected work">
    <div class="folio-index__content">
      <h2>Selected work<span>.</span></h2>
      <div class="folio-index__rows">
        <article v-for="(project, i) in copy.projects" :key="project.id" class="folio-index__entry" :data-project="project.id" :class="{ 'is-previewing': selected === project.id }"
          @pointerenter="selected = project.id" @focusin="selected = project.id">
          <component :is="'button'" type="button" class="folio-index__row" @click="emit('navigate', project.id)">
            <span class="folio-index__reveal" aria-hidden="true">
              <img :src="(indexImages[project.id] ?? projectImages[project.id]).url" alt="" decoding="async" loading="lazy" />
            </span>
            <span class="folio-index__ink">
              <span class="folio-index__position">0{{ i + 1 }}</span><strong>{{ project.name }}</strong>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                <path d="M6 6l12 12m0-9v9H9" />
              </svg>
            </span>
          </component>
          <div class="folio-index__entry-description">
            <p>{{ project.summary }}</p>
            <component :is="'button'" type="button" class="folio-index__jump" @click="emit('navigate', highlights[project.id].target)">
              {{ highlights[project.id].label }}
            </component>
          </div>
        </article>
      </div>
    </div>
    <div class="folio-index__preview" aria-label="Project preview carousel">
      <Transition name="folio-index-reel">
        <div :key="selected" class="folio-index__reel">
          <ImageWheel :images="preview" />
        </div>
      </Transition>
    </div>
  </section>
</template>
