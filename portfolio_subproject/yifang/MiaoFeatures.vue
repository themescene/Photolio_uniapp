<script setup lang="ts">
import MiaoPhones from './MiaoPhones.vue'
const emit = defineEmits<{ image: [url:string] }>()
const pages = [
 {title:'Finding the right result', text:'Traditional search and intelligent recommendations appear together, making the difference visible. The RAG-based intelligent search was developed by my co-founder; I integrated its results into the client experience.', screens:[3,4], label:'Search / retrieval'},
 {title:'A local network, in context', text:'A location-aware query brings nearby craftspeople into the results. In the generated plan, relevant professionals and materials are connected to individual renovation steps.', screens:[5,10], label:'Location / resources'},
 {title:'Progress and budget', text:'A room is broken into stages with status controls. Expenses can be recorded against the work and compared with the project budget.', screens:[11,12], label:'Diary / budget'},
 {title:'A record made on site', text:'Photos, video, voice and text give workers and homeowners ways to document progress against a specific task.', screens:[13,14], label:'Media / progress'},
 {title:'The people behind the work', text:'Craftspeople can present their profile and completed renovation work, connecting a recommendation to the person and their portfolio.', screens:[15,16], label:'Profiles / work'},
 {title:'From material to product', text:'Visual search identifies a photographed material and connects the result to a product on the platform. The screen shows a paint product recognized from a site record.', screens:[17], label:'Vision / product'}
]
</script>
<template>
 <section v-for="(page,i) in pages" :id="'miaozer-feature-'+(i+1)" :key="page.title" class="miao-feature folio-theme folio-pad folio-page" :class="{'folio-theme--dark':i%2===0}" :data-label="'MIAOZER / '+page.title">
  <div class="folio-theme__copy"><div class="folio-theme__heading"><span class="folio-code">02.{{String(i+4).padStart(2,'0')}}</span><h3>{{page.title}}</h3></div><div class="folio-theme__text"><p>{{page.text}}</p></div></div>
  <MiaoPhones :screens="page.screens" @image="emit('image',$event)" />
 </section>
</template>
