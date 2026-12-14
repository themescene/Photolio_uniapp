<script setup lang="ts">
import FolioRailPage from './FolioRailPage.vue'
import { projectReels, reelRatio } from './folioReels'

defineProps<{ research: { heading: string; text: string[]; caption: string }[] }>()
const pages = [
  { id: 'xiedao-renaissance-theme-1', label: 'Proposed edits', title: 'The writer decides what changes.', body: 'We built an editor that marks what the agent would remove and add. The writer can review the proposal before it becomes part of the draft.' },
  { id: 'xiedao-renaissance-theme-2', label: 'Style references', title: 'Save a voice to return to.', body: 'We built a style library where writers could save a description and sample text, then choose that reference in another conversation.' },
  { id: 'xiedao-renaissance-theme-3', label: 'Character relationships', title: 'See how characters connect.', body: 'I built a character relationship graph alongside the conversation. Writers could trace a proposed connection back to the premise they were working from.' },
  { id: 'xiedao-renaissance-theme-4', label: 'Plot structure', title: 'Give a draft a working outline.', body: 'I built the writing structure tool so writers could choose a framework and organize a draft around its stages. The clip shows a goal and a conflict alongside the outline.' },
]

const frames = projectReels['xiedao-renaissance']
</script>

<template>
  <FolioRailPage v-for="(page, i) in pages" :id="page.id" :key="page.id" :title="page.title"
    :label="'Xiedao Renaissance / ' + page.label" :ratio="reelRatio(frames[i])">
    <template #context><p class="folio-rail-page__context">{{ page.label }}</p></template>
    <p>{{ page.body }}</p>
  </FolioRailPage>
 <section id="xiedao-renaissance-research" tabindex="-1" class="xd-research folio-pad folio-page" data-label="Xiedao Renaissance / Model exploration">
  <p class="xd-label">Xiedao Renaissance</p><h3>From interaction to model exploration.</h3>
  <div class="xd-research__columns"><div v-for="item in research" :key="item.heading"><h4>{{item.heading}}</h4><p v-for="p in item.text" :key="p">{{p}}</p></div></div>
  <p class="xd-research__archive">The interfaces above document the 2025 product exploration. The former website is no longer available. The venture has since changed direction.</p>
 </section>
</template>

<style scoped>
.xd-label { font-size: .91rem; font-weight: 650; }
.xd-research{display:flex;flex-direction:column;justify-content:center;gap:40px;background:#252b36;color:#edece7;padding-block:45px;}.folio-site .xd-research h3{font-size:clamp(32px,4vw,64px);line-height:1.05;max-width:22ch;letter-spacing:-.04em;}.xd-research__columns{display:grid;grid-template-columns:repeat(3,1fr);gap:35px;}.xd-research__columns h4{font-size:23px;line-height:1.2;margin:18px 0;}.xd-research__columns p{font-size:16px;line-height:1.6;}.xd-research__archive{max-width:85ch;font-size:.875rem;color:#c3cddd;}
@media(orientation:portrait){.xd-research__columns{grid-template-columns:1fr;gap:26px;}.xd-research__columns h4{margin:12px 0;}}
</style>
