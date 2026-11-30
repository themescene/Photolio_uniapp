<script setup lang="ts">
import {ref,watch} from 'vue'
import type { PortfolioImage } from './media'
import DeviceImage from './DeviceImage.vue'
import LaptopFrame from './LaptopFrame.vue'
const props=defineProps<{ item: PortfolioImage; reveal?: boolean }>()
const ratio=ref(props.item.width/props.item.height)
watch(()=>props.item,item=>{ratio.value=item.width/item.height})
</script>
<template>
 <span class="project-image" :class="['project-image--'+item.treatment,{'project-image--reveal':reveal}]" :style="{'--image-ratio':ratio}">
  <LaptopFrame v-if="item.treatment === 'screen'" class="project-image__laptop">
   <img class="project-image__screen-shot" :src="item.url" :alt="reveal?'':item.title" :width="item.width" :height="item.height" draggable="false" loading="lazy" />
  </LaptopFrame>
  <DeviceImage v-else class="project-image__mount" :src="item.url" :alt="reveal?'':item.title" :kind="item.treatment" :width="item.width" :height="item.height" @loaded="ratio=$event" />
 </span>
</template>
<style scoped>
.project-image{container-type:size;display:flex;width:100%;height:100%;align-items:center;justify-content:center;background:transparent;padding:0;overflow:hidden;}
.project-image__mount{flex:none;width:min(100cqw,calc((100cqh - 6px)*var(--image-ratio) + 6px));min-width:0;}
.project-image--photo .project-image__mount{width:min(100cqw,calc((100cqh - 2px)*var(--image-ratio) + 2px));}
.project-image .project-image__laptop{flex:none;width:min(100cqw,calc(100cqh * var(--image-ratio)));}
.project-image .project-image__screen-shot{position:static;display:block;width:100%;height:auto;}
.project-image--reveal{justify-content:flex-end;}
.project-image--reveal.project-image--photo .project-image__mount{width:58%;}
.project-image--reveal.project-image--phone .project-image__mount{width:15%;margin-right:18%;transform:rotate(9deg);}
.project-image--reveal .project-image__laptop{width:min(54cqw,calc(94cqh * var(--image-ratio)));margin-inline-end:2%;}
</style>
