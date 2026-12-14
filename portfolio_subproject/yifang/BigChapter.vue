<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import FolioRailPage from './FolioRailPage.vue'
import { projectReels, reelRatio } from './folioReels'

const props = defineProps<{ workflowTime: number }>()
const selectedFilm = ref('')
const filmFrame = ref<HTMLIFrameElement | null>(null)
const emit = defineEmits<{
  navigate: [id: string]
  seekWorkflow: [time: number]
  fullscreenWorkflow: []
}>()

const moments = [
  { title: 'Meeting queue', time: 32, stamp: '0:32' },
  { title: 'Files and conversion', time: 135, stamp: '2:15' },
]
const activeMoment = computed(() => moments.filter(moment => props.workflowTime >= moment.time).at(-1))
const workflowRatio = reelRatio(projectReels.brookline[0])
const films = [
  { id: 'jIp08KVBUcA', title: 'Juneteenth 2025 | Brookline for the Culture', start: 119, url: 'https://www.youtube.com/watch?v=jIp08KVBUcA&t=119s' },
  { id: 'utavFhmSAXs', title: 'The Gift Cart Guardian', start: 0, url: 'https://www.youtube.com/watch?v=utavFhmSAXs' },
]
const film = computed(() => films.find(item => item.id === selectedFilm.value))

async function openFilm(id: string) {
  selectedFilm.value = id
  await nextTick()
  filmFrame.value?.focus({ preventScroll: true })
}
</script>

<template>
  <section class="big-opening folio-page folio-pad" data-label="Brookline Interactive Group">
    <header>Brookline Interactive Group</header>
    <div class="big-opening__frame">
      <span class="big-opening__edge big-opening__edge--left" aria-hidden="true">B</span>
      <span class="big-opening__edge big-opening__edge--middle" aria-hidden="true">I</span>
      <span class="big-opening__edge big-opening__edge--right" aria-hidden="true">G</span>
      <div class="big-opening__center">
        <h2>On site.<br /><em>On air.</em></h2>
        <p>Camera operation, live production, editing, and workflow automation for community media.</p>
      </div>
    </div>
    <footer>
      <span>Brookline, Massachusetts · Summer 2025</span>
      <component :is="'button'" type="button" @click="emit('navigate', 'brookline-workflow')">Watch the workflow <span aria-hidden="true">↓</span></component>
    </footer>
  </section>

  <FolioRailPage id="brookline-workflow" label="Brookline Interactive Group / Meeting recordings"
    title="Preparing meeting recordings." :ratio="workflowRatio">
    <template #context><p class="folio-rail-page__context">Brookline Interactive Group</p></template>
    <p>I scripted the download and FFmpeg conversion of municipal recordings with Python and Selenium. The demo follows the queue and converted files. The broader publishing workflow included lower-thirds and Cablecast.tv uploads.</p>
    <div class="big-workflow__moments" role="group" aria-label="Jump to a moment in the workflow">
      <component v-for="moment in moments" :key="moment.time" :is="'button'" type="button" class="big-moment"
        :aria-current="activeMoment === moment ? 'step' : undefined" @click="emit('seekWorkflow', moment.time)">
        <span>{{ moment.stamp }}</span><strong>{{ moment.title }}</strong>
      </component>
    </div>
    <template #actions>
      <component :is="'button'" type="button" @click="emit('fullscreenWorkflow')">Open fullscreen</component>
      <a href="https://github.com/themescene/brookline-media-workflow" target="_blank" rel="noopener noreferrer">Read the code</a>
    </template>
  </FolioRailPage>

  <section id="brookline-production" tabindex="-1" class="big-production folio-page folio-pad" data-label="Brookline Interactive Group / Production and editing">
    <header class="big-section-heading">
      <p>Live production and editing</p>
      <h3>From the control room to the cut.</h3>
    </header>
    <div class="big-films">
      <div class="big-film-frame">
        <iframe v-if="film" :key="film.id" ref="filmFrame"
          :src="'https://www.youtube-nocookie.com/embed/' + film.id + '?autoplay=1&start=' + film.start"
          :title="film.title" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen />
        <component v-else :is="'button'" type="button" class="big-film-cover" @click="openFilm(films[0].id)">
          <strong>Juneteenth 2025</strong>
          <span>Play the excerpt <span aria-hidden="true">↗</span></span>
        </component>
      </div>
      <div class="big-film-index">
        <p>I edited both films and supported more than ten on-location shoots. My live work included multi-camera PTZ operation, graphics compositing in Broadcast Pix, and voting displays for 255 attendees at Brookline Town Meeting.</p>
        <article v-for="item in films" :key="item.id">
          <h4>{{ item.title }}</h4>
          <div>
            <component :is="'button'" type="button" :aria-pressed="selectedFilm === item.id"
              :aria-label="'Play ' + item.title" @click="openFilm(item.id)">Play here</component>
            <a :href="item.url" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.big-opening {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: clamp(16px, 3dvh, 30px);
  padding-block: clamp(22px, 4dvh, 38px);
  color: var(--tone);
  background: var(--ground);
  overflow: hidden;
}
.big-opening :is(header, footer) { position: relative; z-index: 1; font-size: .875rem; font-weight: 650; }
.big-opening footer { display: flex; justify-content: space-between; align-items: center; gap: 8px 20px; flex-wrap: wrap; }
.folio-site .big-opening footer button[type="button"] { min-height: 44px; font-weight: 650; text-decoration: underline; text-underline-offset: 5px; }
.big-opening__frame {
  position: relative;
  flex: 1;
  min-height: min(470px, max(230px, calc(var(--folio-view) - 175px)));
  display: grid;
  place-items: center;
  border-block: 1px solid #acdae044;
  isolation: isolate;
}
.big-opening__center { width: 53%; padding-block: 28px; }
.folio-site .big-opening h2 {
  margin-bottom: .26em;
  font-size: clamp(52px, min(8vw, 15dvh), 118px);
  font-weight: 800;
  line-height: .94;
  letter-spacing: -.058em;
}
.big-opening h2 em { font: italic 1.04em/.92 Georgia,serif; }
.big-opening__center p { max-width: 35ch; font-size: clamp(16px, 1.6vw, 22px); line-height: 1.46; }
.big-opening__edge {
  position: absolute;
  top: 50%;
  z-index: -1;
  transform: translateY(-50%);
  font-size: clamp(180px, 31vw, 540px);
  font-weight: 900;
  line-height: 1;
  color: #acdae020;
  pointer-events: none;
}
.big-opening__edge--left { left: -12%; }
.big-opening__edge--middle { left: 64%; }
.big-opening__edge--right { right: -12%; }

.big-workflow__moments { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
.folio-site .big-moment[type="button"] {
  display: flex;
  flex-wrap: wrap;
  gap: 0 8px;
  align-items: center;
  min-height: 44px;
  padding-block: 7px;
  border-bottom: 1px solid var(--rail-rule);
  font-size: .8rem;
  line-height: 1.28;
  color: var(--rail-muted);
}
.big-moment span { font-variant-numeric: tabular-nums; }
.folio-site .big-moment:is([aria-current], :hover) { color: var(--rail-accent); border-color: var(--rail-accent); }

.big-production {
  display: grid;
  align-content: center;
  gap: clamp(18px, 4vw, 38px);
  padding-block: var(--folio-section-pad);
  color: var(--ground);
  background: var(--case-paper);
}
.big-section-heading p { font-size: .875rem; font-weight: 650; }
.folio-site .big-section-heading h3 {
  margin-top: .2em;
  font-size: clamp(32px, 4vw, 62px);
  line-height: 1.03;
  letter-spacing: -.045em;
}
.big-films { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: clamp(18px, 5vw, 76px); align-items: start; }
.big-film-frame { aspect-ratio: 16/9; width: 100%; background: var(--ground); color: var(--tone); }
.folio-site .big-film-cover[type="button"] {
  display: grid;
  width: 100%;
  height: 100%;
  align-content: end;
  gap: 9px;
  padding: clamp(16px, 4vw, 60px);
}
.big-film-cover > span { font-size: .875rem; text-decoration: underline; text-underline-offset: 4px; }
.big-film-cover strong { font-size: clamp(26px, 4.3vw, 68px); line-height: 1; letter-spacing: -.05em; }
.big-film-frame iframe { display: block; width: 100%; height: 100%; border: 0; }
.big-film-index > p { margin-bottom: 12px; }
.big-film-index article { padding-top: 10px; border-top: 1px solid var(--case-line); }
.big-film-index article div { display: flex; align-items: center; gap: 20px; }
.big-film-index h4 { font-size: clamp(16px, 1.45vw, 22px); margin: 0; line-height: 1.2; }
.folio-site .big-film-index button[type="button"], .big-film-index a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: .875rem;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 4px;
}
@media (orientation: portrait), (max-width: 760px) {
  .big-opening__center { width: 86%; }
  .big-opening__edge { font-size: 60vw; }
  .big-opening__edge--left { left: -18%; }
  .big-opening__edge--middle { left: 40%; }
  .big-opening__edge--right { right: -18%; }
  .big-films { grid-template-columns: 1fr; }
}
</style>
