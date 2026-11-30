<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import DocumentPreview from '../reading/DocumentPreview.vue'
import SpaceButton from '../ui/SpaceButton.vue'
import SpaceDialog from '../ui/SpaceDialog.vue'
import ArchiveCollection from './ArchiveCollection.vue'
import { ARCHIVE_TITLE, archiveMedia, archivePosters, type ArchiveMediaId, type ArchivePoster } from './archive'

const fullscreen = defineModel<boolean>('fullscreen', { required: true })
const page = ref(1)
const selected = ref<ArchiveMediaId | null>(null)
const poster = ref<ArchivePoster | null>(null)
const viewer = ref<HTMLElement | null>(null)
const media = computed(() => selected.value ? archiveMedia[selected.value] : undefined)
const title = computed(() => poster.value?.title ?? media.value?.title ?? ARCHIVE_TITLE)
const closeLabel = computed(() => poster.value ? 'Back to posters' : media.value ? 'Back to collection' : 'Exit full screen')
let collectionSource: HTMLButtonElement | null = null
let posterSource: HTMLButtonElement | null = null

function focusDialogAction() {
  viewer.value?.closest('.ps-dialog')?.querySelector<HTMLElement>('.ps-dialog__header button')?.focus()
}

async function openMedia(id: ArchiveMediaId, source: HTMLButtonElement) {
  collectionSource = fullscreen.value ? source : null
  selected.value = id
  fullscreen.value = true
  await nextTick()
  focusDialogAction()
}

async function openPoster(item: ArchivePoster, event: MouseEvent) {
  posterSource = event.currentTarget as HTMLButtonElement
  poster.value = item
  await nextTick()
  focusDialogAction()
}

async function close() {
  if (poster.value) {
    poster.value = null
    await nextTick()
    posterSource?.focus({ preventScroll: true })
    posterSource = null
  } else if (selected.value) {
    selected.value = null
    await nextTick()
    const source = collectionSource?.getClientRects().length
      ? collectionSource
      : viewer.value?.querySelector<HTMLButtonElement>('.folio-archive__links button')
    source?.focus({ preventScroll: true })
    collectionSource = null
  } else {
    fullscreen.value = false
  }
}
</script>

<template>
  <section id="archive" tabindex="-1" class="folio-archive folio-pad folio-page" data-label="Archive" aria-labelledby="archive-title">
    <header class="folio-archive__header">
      <h2 id="archive-title">Work Collection <span>2020–2024</span></h2>
      <SpaceButton class="folio-archive__expand" @click="fullscreen = true">Full screen <span aria-hidden="true">⤢</span></SpaceButton>
    </header>
    <ArchiveCollection v-model:page="page" :inert="fullscreen" @open="openMedia" />

    <SpaceDialog v-if="fullscreen" :title="title" :close-label="closeLabel" class="folio-fullscreen-dialog folio-archive__dialog" @close="close">
      <div ref="viewer" class="folio-archive__viewer">
        <ArchiveCollection v-show="!media" v-model:page="page" fullscreen @open="openMedia" />
        <DocumentPreview v-if="media?.kind === 'pdf'" :key="selected" :src="media.url" :title="media.title" kind="pdf" fit-page />
        <component :is="'video'" v-else-if="media?.kind === 'video'" class="folio-archive__video" :aria-label="media.title" :src="media.url"
          controls playsinline preload="metadata" tabindex="0" data-media-autoplay="false" />
        <template v-else-if="media?.kind === 'gallery'">
          <div v-show="!poster" class="folio-archive__gallery">
            <section v-for="group in archivePosters" :key="group.title" class="folio-archive__poster-group">
              <h3>{{ group.title }}</h3>
              <div class="folio-archive__poster-grid">
                <SpaceButton v-for="item in group.items" :key="item.url" class="folio-archive__poster" data-folio-cursor="dot" @click="openPoster(item, $event)">
                  <img :src="item.thumbnail" alt="" loading="lazy" decoding="async" />
                  <span>{{ item.title }}</span>
                </SpaceButton>
              </div>
            </section>
          </div>
          <div v-if="poster" class="folio-archive__poster-full"><img :src="poster.url" :alt="poster.title" /></div>
        </template>
      </div>
    </SpaceDialog>
  </section>
</template>
