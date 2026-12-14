<script setup lang="ts">
import { useEvidenceFilm } from './useEvidenceFilm'

const props = defineProps<{ src: string; poster: string; title: string; width: number; height: number }>()
const emit = defineEmits<{ time: [seconds: number] }>()
const { player, started, unavailable, playFrom } = useEvidenceFilm(props.src)

function openFullscreen() {
  const video = player.value
  if (!video) return
  if (!started.value) playFrom()
  if (video.requestFullscreen) void video.requestFullscreen().catch(() => {})
  else (video as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
}

defineExpose({ playFrom, openFullscreen })
</script>

<template>
  <div class="folio-reel-video">
    <component :is="'video'" ref="player" class="folio-reel-screen" :controls="started && !unavailable"
      :style="{ aspectRatio: width + ' / ' + height }"
      :poster="poster" :width="width" :height="height" :aria-label="title"
      muted loop playsinline preload="none" data-playback-owner="component" data-media-autoplay="false"
      @error="unavailable = true" @timeupdate="emit('time', player?.currentTime ?? 0)" />
    <component v-if="!started || unavailable" :is="'button'" type="button" class="folio-reel-video__play"
      @click="playFrom()">{{ unavailable ? 'Retry video' : 'Play video' }}</component>
  </div>
</template>

<style scoped>
.folio-reel-video { position: relative; }
.folio-site .folio-reel-video__play[type="button"] {
  position: absolute;
  inset: auto auto 8% 50%;
  translate: -50% 0;
  min-height: 44px;
  padding-inline: 15px;
  border: 1px solid #ffffff68;
  border-radius: 4px;
  background: #181a1cf2;
  color: white;
  font-size: .875rem;
  font-weight: 650;
  white-space: nowrap;
}
</style>
