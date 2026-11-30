<script setup lang="ts">
import LaptopFrame from './LaptopFrame.vue'
import XiedaoVideo from './XiedaoVideo.vue'

defineProps<{ research: {heading:string; text:string[]; caption:string}[] }>()
const emit=defineEmits<{image:[url:string]}>()
const pages=[
 {title:'Assistance that stays open to revision',body:'The writing agent connects research and revision within the editor. Proposed changes appear alongside the original text, while the conversation keeps requests and follow-up feedback in view. Writers can review the differences, accept or discard changes, and ask for another revision.',steps:'Research → Propose → Review',label:'Revision / Author control',alt:'Writing editor with red and green proposed revisions, assistant feedback, and accept or discard controls.',note:'Suggested changes remain visible before they become part of the draft.'},
 {title:'A voice to return to',body:'A writing-style library lets writers save a description and sample text, then select that reference when working with the assistant. Personal writing or a literary reference becomes a reusable starting point for exploring tone and expression.',steps:'Describe → Save → Reuse',label:'Voice / Style references',alt:'Writing-style library with a saved reference and an editable sample text.',note:'A saved reference connects a writing preference to the next conversation.'},
 {title:'See how the story connects',body:'The assistant turns a writer’s premise into a character relationship diagram within the editor. The conversation remains alongside the visual result, allowing the writer to move between a written request and an overview of the story’s connections.',steps:'Describe → Map → Explore',label:'Structure / Character relationships',alt:'Character relationship diagram displayed next to the conversation that requested it.',note:'The request and its visual result share the same workspace.'},
 {title:'Give the plot a working structure',body:'Writers can choose a structure such as LOCK, three-act storytelling, or 起承转合, then organize their draft around its stages. The outline keeps character goals, conflict, and resolution alongside the writing workspace.',steps:'Choose → Organize → Develop',label:'Plot structure',alt:'Plot structure selection and chapter outline in the writing editor.',note:''}
]
</script>
<template>
 <section v-for="(page,i) in pages" :id="'xiedao-renaissance-theme-'+(i+1)" :key="page.title" class="xd-feature folio-theme folio-pad folio-page" :class="{'folio-theme--dark':i%2===1}" :data-label="'Xiedao / '+page.title">
  <div class="folio-theme__copy"><div class="folio-theme__heading"><span class="folio-code">03.{{String(i+1).padStart(2,'0')}}</span><h3>{{page.title}}</h3></div><div class="folio-theme__text"><p>{{page.body}}</p></div></div>
  <div class="xd-feature__media" data-reveal>
   <XiedaoVideo v-if="i!==1" :src="'/folio-xiedao/'+({0:'revision',2:'relationships',3:'plot-structure'}[i])+'.mp4'" :title="page.title" />
   <component v-else :is="'button'" type="button" class="xd-screen" data-folio-cursor="dot" :aria-label="'Enlarge: '+page.title" @click="emit('image','/folio-xiedao/x2.png')"><LaptopFrame><img :src="'/folio-xiedao/x2.png'" :alt="page.alt" width="2174" height="1376" loading="lazy" /></LaptopFrame></component>
  </div>
 </section>
 <section id="xiedao-renaissance-research" class="xd-research folio-pad folio-page" data-label="Xiedao / Model exploration">
  <p class="folio-code">03.05</p><h3>From interaction to model exploration.</h3>
  <div class="xd-research__columns"><div v-for="(item,i) in research" :key="item.heading"><span>0{{i+1}}</span><h4>{{item.heading}}</h4><p v-for="p in item.text" :key="p">{{p}}</p></div></div>
  <p class="xd-research__archive">The interfaces above document the 2025 product exploration. The former website is no longer available; the venture has since changed direction.</p>
 </section>
</template>
<style scoped>
.xd-feature__media{width:100%;min-width:0;}.folio-site .xd-screen[type="button"]{display:block;width:100%;cursor:zoom-in;}.xd-screen img{display:block;width:100%;height:auto;margin-top:-5.8%;}
.xd-research{display:flex;flex-direction:column;justify-content:center;gap:40px;background:#252b36;color:#edece7;padding-block:45px;}.folio-site .xd-research h3{font-size:clamp(32px,4vw,64px);line-height:1.05;max-width:22ch;letter-spacing:-.04em;}.xd-research__columns{display:grid;grid-template-columns:repeat(3,1fr);gap:35px;}.xd-research__columns h4{font-size:23px;line-height:1.2;margin:18px 0;}.xd-research__columns p{font-size:16px;line-height:1.6;}.xd-research__columns span,.xd-research__archive{font:12px/1.6 'Courier New',monospace;}.xd-research__archive{max-width:85ch;}
@media(orientation:portrait){.xd-research__columns{grid-template-columns:1fr;gap:26px;}.xd-research__columns h4{margin:12px 0;}}
</style>
