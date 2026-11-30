<script setup lang="ts">
import { computed } from 'vue'
import DocumentPreview from '../reading/DocumentPreview.vue'
import SpaceButton from '../ui/SpaceButton.vue'
import { ARCHIVE_PDF, ARCHIVE_TITLE, archiveHotspots, archiveHotspotStyle, type ArchiveMediaId } from './archive'

defineProps<{ fullscreen?: boolean }>()
const page = defineModel<number>('page', { required: true })
const emit = defineEmits<{ open: [id: ArchiveMediaId, source: HTMLButtonElement] }>()
const links = computed(() => archiveHotspots[page.value] ?? [])

function open(id: ArchiveMediaId, event: MouseEvent) {
  const button = event.currentTarget
  if (button instanceof HTMLButtonElement) emit('open', id, button)
}
</script>

<template>
  <div class="folio-archive__collection">
    <DocumentPreview v-model:page="page" :src="ARCHIVE_PDF" :title="ARCHIVE_TITLE" kind="pdf" fit-page :lazy="!fullscreen" :zoomable="fullscreen" class="folio-archive__pdf">
      <template #page-overlay="{ page: shown }">
        <component :is="'button'" v-for="link in archiveHotspots[shown]" :key="link.label" type="button" class="folio-archive__hotspot"
          :style="archiveHotspotStyle(link.rect)" :aria-label="link.label" data-folio-cursor="dot" tabindex="-1" @click="open(link.id, $event)" />
      </template>
    </DocumentPreview>
    <div v-if="links.length" class="folio-archive__links" aria-label="Related media">
      <SpaceButton v-for="link in links" :key="link.label" variant="quiet" @click="open(link.id, $event)">{{ link.label }} <span aria-hidden="true">›</span></SpaceButton>
    </div>
  </div>
</template>
