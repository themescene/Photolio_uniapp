<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import FolioReelFrame from './FolioReelFrame.vue'
import { reelRatio, type ReelItem } from './folioReels'

const props = defineProps<{ items: ReelItem[]; selected: string }>()
const emit = defineEmits<{ select: [item: ReelItem] }>()
const viewport = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
const position = ref(0)
const ready = ref(false)
const portrait = matchMedia('(orientation: portrait)')
const index = computed(() => props.items.findIndex(item => item.id === props.selected))
const current = computed(() => props.items[index.value])
const next = computed(() => props.items[index.value + 1])
let observer: ResizeObserver | undefined

function align() {
  const card = track.value?.children[index.value] as HTMLElement | undefined
  if (card) position.value = portrait.matches ? card.offsetTop : card.offsetLeft
}

watch(() => props.selected, align, { flush: 'post' })
onMounted(() => {
  align()
  requestAnimationFrame(() => { ready.value = true })
  portrait.addEventListener('change', align)
  if (viewport.value) {
    observer = new ResizeObserver(align)
    observer.observe(viewport.value)
  }
})
onUnmounted(() => {
  observer?.disconnect()
  portrait.removeEventListener('change', align)
})
</script>

<template>
  <div v-if="current" class="folio-project-rail" aria-label="Project media"
    :class="{ 'folio-project-rail--ready': ready, 'folio-project-rail--next': next }"
    :style="{ '--reel-ratio': reelRatio(current), '--reel-offset': -position + 'px' }">
    <div ref="viewport" class="folio-project-rail__viewport">
      <div ref="track" class="folio-project-rail__track">
        <div v-for="(item, i) of items" :key="item.id" class="folio-project-rail__item"
          :class="{ 'is-current': i === index }" :inert="i !== index" :style="{ '--reel-ratio': reelRatio(item) }">
          <FolioReelFrame :item="item">
            <template v-if="i === index" #default><slot :item="item" /></template>
          </FolioReelFrame>
        </div>
      </div>
    </div>
    <component v-if="next" :is="'button'" type="button" class="folio-project-rail__next"
      :aria-label="'Next media: ' + next.title" :title="next.title" @click="emit('select', next)">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="M5 12h13m-5-5 5 5-5 5" />
      </svg>
    </component>
  </div>
</template>
