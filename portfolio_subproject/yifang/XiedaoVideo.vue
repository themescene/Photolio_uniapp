<script setup lang="ts">
import { ref } from 'vue'
import LaptopFrame from './LaptopFrame.vue'
import { useVisibleVideo } from './useVisibleVideo'
defineProps<{src:string; title:string}>()
const player=ref<HTMLVideoElement|null>(null)
const playing=ref(false)
useVisibleVideo(player)
function toggle(){const video=player.value;if(!video)return;if(video.paused)void video.play().catch(()=>{});else video.pause()}
</script>
<template>
 <div class="xd-video">
  <LaptopFrame><component :is="'video'" ref="player" class="xd-video__screen" :src="src" muted loop playsinline preload="metadata" data-playback-owner="component" :aria-label="title" @play="playing=true" @pause="playing=false" /></LaptopFrame>
  <component :is="'button'" type="button" class="xd-video__control" @click="toggle">{{playing?'Pause film':'Play film'}} ↗</component>
 </div>
</template>
<style scoped>
.xd-video{width:100%;min-width:0;}.xd-video__screen{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#15171a;}.folio-site .xd-video__control[type="button"]{display:block;margin:14px auto 0;font:11px/1.5 'Courier New',monospace;}
</style>
