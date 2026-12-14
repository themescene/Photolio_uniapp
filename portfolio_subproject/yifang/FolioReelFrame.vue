<script setup lang="ts">
import LaptopFrame from './LaptopFrame.vue'
import PhoneFrame from './PhoneFrame.vue'
import WoodFrame from './WoodFrame.vue'
import ServerFrame from './ServerFrame.vue'
import PhotolioContinuity from './PhotolioContinuity.vue'
import type { ReelItem } from './folioReels'

defineProps<{ item: ReelItem }>()
</script>

<template>
  <div class="folio-reel-frame">
    <ServerFrame v-if="item.railFrame === 'server'">
      <slot><PhotolioContinuity /></slot>
    </ServerFrame>
    <WoodFrame v-else-if="item.railFrame === 'wood'">
      <slot>
        <img class="folio-reel-frame__image" :src="item.url" :alt="item.title" :width="item.width" :height="item.height"
          loading="lazy" decoding="async" draggable="false" />
      </slot>
    </WoodFrame>
    <div v-else-if="item.railFrame === 'dual-phone'" class="folio-dual-phones">
      <slot>
        <figure v-for="shot in item.pair" :key="shot.url" class="folio-dual-phones__item">
          <PhoneFrame>
            <img class="folio-reel-frame__image" :src="shot.url" :alt="shot.title" :width="shot.width" :height="shot.height"
              loading="lazy" decoding="async" draggable="false" />
          </PhoneFrame>
          <figcaption>{{ shot.label }}</figcaption>
        </figure>
      </slot>
    </div>
    <component v-else :is="item.treatment === 'phone' ? PhoneFrame : item.treatment === 'screen' ? LaptopFrame : 'div'">
      <slot>
        <img class="folio-reel-frame__image" :src="item.url" :alt="item.title" :width="item.width" :height="item.height"
          loading="lazy" decoding="async" draggable="false" />
      </slot>
    </component>
  </div>
</template>

<style scoped>
.folio-reel-frame { width: 100%; container-type: inline-size; }
.folio-reel-frame__image { display: block; width: 100%; height: auto; }
.folio-dual-phones {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: clamp(10px, 3cqw, 28px);
  width: 100%;
}
.folio-dual-phones :deep(.folio-dual-phones__item) {
  display: flex;
  flex-direction: column;
  gap: clamp(6px, 1.3cqw, 11px);
  min-width: 0;
  margin: 0;
  container-type: inline-size;
}
.folio-dual-phones :deep(figcaption) {
  font: 600 clamp(9.5px, 1.45cqw, 12.5px)/1.3 var(--folio-sans);
  letter-spacing: .09em;
  text-transform: uppercase;
  color: var(--rail-muted);
  text-align: center;
  font-variant-numeric: tabular-nums;
}
</style>
