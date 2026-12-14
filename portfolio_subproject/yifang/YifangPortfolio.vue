<script setup lang="ts">
import { computed, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { previewLocaleKey } from '@/i18n'
import DocumentPreview from '../reading/DocumentPreview.vue'
import SpaceDialog from '../ui/SpaceDialog.vue'
import H5ImagePreview from '@/components/H5ImagePreview.vue'
import copy from './copy.json'
import { affiliations, demoImages, localImages, portfolioImages, sampleDocument, sampleVideo } from './media'
import { projectReels, reelRatio, type ReelItem } from './folioReels'
import { renovationFilm, renovationScenes } from './renovationStory'
import { ARCHIVE_TITLE, RESUME_PDF } from './archive'
import ArchiveReader from './ArchiveReader.vue'
import SelectedWork from './SelectedWork.vue'
import FolioRailPage from './FolioRailPage.vue'
import FolioProjectRail from './FolioProjectRail.vue'
import FolioReelVideo from './FolioReelVideo.vue'
import PhoneFrame from './PhoneFrame.vue'
import PhotolioContinuity from './PhotolioContinuity.vue'
import RenovationFilm from './RenovationFilm.vue'
import XiedaoRevision from './XiedaoRevision.vue'
import ImageWheel from './ImageWheel.vue'
import FolioEmblem from './FolioEmblem.vue'
import FolioAbout from './FolioAbout.vue'
import FolioEntrance from './FolioEntrance.vue'
import DesignLab from './DesignLab.vue'
import PhotolioVisual from './PhotolioVisual.vue'
import MiaoOpening from './MiaoOpening.vue'
import BigChapter from './BigChapter.vue'
import XiedaoVisual from './XiedaoVisual.vue'
import XiedaoFeatures from './XiedaoFeatures.vue'
import './styles/photolio.css'
import './styles/miaozer.css'
import { useFolioPaging } from './useFolioPaging'
import { useFolioCursor } from './useFolioCursor'
import PageActions from './ui/PageActions.vue'
import './folio.css'

provide(previewLocaleKey, 'en')

const labMode = new URLSearchParams(location.search).get('view') === 'lab'
const root = ref<HTMLElement | null>(null)
const { progress, activeLabel, activeProject, activePage, presentation, jump, followChapter, onScroll, pause } = useFolioPaging(root)
const entering = ref(!labMode && !new URLSearchParams(location.hash.split('?')[1]).has('work') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
const wheelArriving = ref(false)
const reading = ref<'resume' | 'sample' | null>(null)
const archiveFullscreen = ref(false)
const video = ref<{ url: string; title: string; startAt?: number } | null>(null)
const openPhotolio = ref(false)
const cursor = ref<HTMLElement | null>(null)
const { pointerMove, updateCursor, hideCursor } = useFolioCursor(cursor)
const image = ref('')
const sampleImage = localImages.at(-1) || demoImages.photolio
const miaoReel: ReelItem[] = renovationScenes.map(scene => ({
  id: scene.id,
  project: 'miaozhuang',
  title: 'MIAOZER · ' + scene.name,
  url: scene.poster,
  treatment: 'phone',
  width: renovationFilm.width,
  height: renovationFilm.height,
}))
const reels = {
  ...Object.fromEntries(Object.entries(projectReels).map(([key, items]) => [key, items.filter(item => !item.wheelHidden)])),
  miaozhuang: miaoReel,
}
const wheelImages = Array.from(new Map(
  [...portfolioImages, ...Object.values(reels).flat()].map(item => [item.url, item])
).values())
for (let i = wheelImages.length - 1; i > 0; i--) {
  const next = Math.floor(Math.random() * (i + 1))
  ;[wheelImages[i], wheelImages[next]] = [wheelImages[next], wheelImages[i]]
}

const reelChoices = ref<Record<string, string>>({})
const photolioThemes = copy.projects[0].themes
const photolioPages = [
  {
    id: 'photolio-theme-1',
    label: photolioThemes[0].heading,
    title: photolioThemes[0].heading,
    paragraphs: photolioThemes[0].text,
  },
  {
    id: 'photolio-theme-2',
    label: 'Where keepsakes meet people',
    title: 'Where keepsakes meet people',
    paragraphs: ['We tried graduations, events, and local partnerships. Questions from prospective partners shifted our attention to how people would find the product and retrieve the memories later.'],
  },
  {
    id: 'photolio-theme-2b',
    label: photolioThemes[1].heading,
    title: photolioThemes[1].heading,
    paragraphs: photolioThemes[1].text,
  },
  {
    id: 'photolio-theme-3',
    label: photolioThemes[2].heading,
    title: photolioThemes[2].heading,
    paragraphs: photolioThemes[2].text,
    caption: photolioThemes[2].caption,
    siteLink: true,
  },
  {
    id: 'photolio-theme-4',
    label: 'From selection to publishing',
    title: 'From selection to publishing',
    paragraphs: ['I built an editor for selecting, previewing, and arranging memories. Visitors see the published page. The owner keeps control over what appears and how it’s arranged.'],
    openApp: true,
  },
]
const currentReel = computed(() => (projectReels[presentation.value?.project ?? ''] ?? []).filter(item => item.page))
const activeItem = computed(() => {
  const page = presentation.value?.page
  if (!page) return undefined
  const items = currentReel.value.filter(item => item.page === page)
  return items.find(item => item.id === reelChoices.value[page]) ?? items[0]
})
const filmVisible = computed(() => presentation.value?.project === 'miaozhuang')
const stageAtTop = computed(() => !!presentation.value && presentation.value.headerCover < 2)
const barStyle = computed(() => activeProject.value && presentation.value ? { '--bar-cover': presentation.value.headerCover + 'px' } : undefined)
const railPlayer = ref<InstanceType<typeof FolioReelVideo> | null>(null)
const workflowTime = ref(0)

function navigateFilm(id: string, fromPlayback: boolean) {
  if (fromPlayback && (!stageAtTop.value || (presentation.value?.bottom ?? 0) >= 2)) return
  followChapter(id, fromPlayback)
}

function photolioRatio(page: string) {
  const frame = projectReels.photolio.find(item => item.page === page)
  return frame ? reelRatio(frame) : 1
}

function selectItem(item: ReelItem) {
  if (!item.page) return
  reelChoices.value[item.page] = item.id
  if (item.page !== activePage.value) jump(item.page)
}

function timeLabel(time: number) {
  return Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0')
}

const gallery = computed(() => {
  const images = wheelImages.map(item => item.url)
  return image.value && !images.includes(image.value) ? [image.value] : images
})
const readingUrl = computed(() => reading.value === 'sample' ? sampleDocument : RESUME_PDF)
const readingTitle = computed(() => reading.value === 'sample' ? 'Sample PDF' : 'Résumé')
function seekFullscreenVideo(event: Event) {
  const player = event.currentTarget
  const startAt = video.value?.startAt
  if (!(player instanceof HTMLVideoElement) || startAt === undefined) return
  player.currentTime = startAt
  void player.play().catch(() => {
    // Native controls remain available if the browser blocks starting the video.
  })
}
watch(() => !!(entering.value || reading.value || image.value || video.value || openPhotolio.value || archiveFullscreen.value), open => {
  pause(open)
  if (open) hideCursor()
}, { immediate: true })
function labNavigate(id: string) {
  if (id === 'archive') location.assign('/#/pages/yifang-wang?work=archive')
  else jump(id)
}
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (!root.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('is-revealed', entry.isIntersecting)
  }, { threshold: .1 })
  root.value.querySelectorAll('[data-reveal]').forEach(node => observer?.observe(node))
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <FolioEntrance v-if="entering" @arrive="wheelArriving = true" @complete="entering = false" />
  <main ref="root" class="folio-site" :class="{ 'folio-site--entering': entering, 'folio-site--arriving': wheelArriving, 'folio-site--renovation': filmVisible }" :inert="entering" lang="en" @scroll.passive="onScroll(); updateCursor()" @pointermove="pointerMove" @pointerleave="hideCursor">
    <Teleport to="body"><span ref="cursor" class="folio-cursor" aria-hidden="true"></span></Teleport>
    <a v-if="!labMode" class="folio-skip" href="#work" @click.prevent="jump('work')">Skip to selected work</a>
    <header class="folio-bar" :class="[activeProject ? 'folio-case--' + activeProject : '', { 'folio-bar--paper': activeLabel === 'Home' || activeLabel === 'Selected work', 'folio-bar--case': activeProject, 'folio-bar--stage': stageAtTop }]" :style="barStyle">
      <component v-if="activeProject" :is="'button'" type="button" class="folio-case-back" @click="jump('work')">
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M15 10H5m4-4-4 4 4 4" />
        </svg>
        Selected work
      </component>
      <component v-else :is="'button'" type="button" class="folio-mark" aria-label="Yifang Wang, back to top" @click="jump(labMode ? 'media-samples' : 'top')">
        <FolioEmblem :size="28" />
        <span class="folio-mark__name">Yifang<span class="folio-mark__surname"> Wang</span></span>
      </component>
      <span v-if="filmVisible && stageAtTop" class="folio-presentation__project">MIAOZER</span>
      <nav v-if="labMode" aria-label="Design lab"><a href="/#/pages/yifang-wang">← Portfolio</a><component :is="'button'" type="button" @click="jump('media-samples')">Media</component><component :is="'button'" type="button" @click="jump('design-lab')">Studies</component></nav>
      <nav v-else-if="!activeProject" aria-label="Portfolio">
        <component :is="'button'" type="button" @click="jump('work')">Work</component><component :is="'button'" type="button" @click="jump('archive')">Archive</component><component :is="'button'" type="button" @click="jump('about')">About</component>
        <component :is="'button'" type="button" class="folio-resume" @click="reading = 'resume'">Résumé <span aria-hidden="true">↗</span></component>
      </nav>
      <div v-if="!activeProject" class="folio-progress" aria-hidden="true" :style="{ transform: 'scaleX(' + progress + ')' }"></div>
    </header>

    <section v-if="!labMode" id="top" tabindex="-1" class="folio-hero folio-page" data-label="Home">
      <div class="folio-hero__label"><span class="folio-hero__year">Image gallery — drag to browse</span></div>
      <div class="folio-hero__composition">
        <ImageWheel :images="wheelImages">
          <div class="folio-cover-type">
            <h1><span><strong>Work</strong></span><span><strong>Collection</strong></span></h1>
            <div class="folio-cover-type__echo" aria-hidden="true"><span>Work Collection</span><span>Work Collection</span><span>Work Collection</span></div>
          </div>
        </ImageWheel>
      </div>
      <div class="folio-hero__bottom">
        <div><p>{{ copy.discipline }}</p><p>{{ copy.statement }}</p></div>
        <component :is="'button'" type="button" class="folio-down" @click="jump('work')"><span>Explore work</span><span aria-hidden="true">↓</span></component>
      </div>
    </section>

    <SelectedWork v-if="!labMode" :reels="reels" @navigate="jump" />

    <article v-for="(project, i) in (labMode ? [] : copy.projects)" :id="project.id" :key="project.id" tabindex="-1" class="folio-case"
      :class="'folio-case--' + project.id" :data-chapter="'0' + (i + 1)">
      <BigChapter v-if="project.id === 'brookline'" :workflow-time="workflowTime" @navigate="jump"
        @seek-workflow="railPlayer?.playFrom($event)" @fullscreen-workflow="railPlayer?.openFullscreen()" />
      <MiaoOpening v-else-if="project.id === 'miaozhuang'" :lead="project.lead" @navigate="jump" />
      <div v-else-if="project.id === 'xiedao-renaissance'" class="xiedao-opening folio-page" :data-label="project.name">
        <XiedaoVisual :lead="project.lead" @navigate="jump" />
      </div>
      <div v-else class="photolio-opening" :data-label="project.name">
        <div class="folio-case__cover folio-pad folio-page" :data-label="project.name">
          <div class="folio-eyebrow"><span class="folio-case__identity"><span class="folio-case__number">0{{ i + 1 }} /</span> <strong>{{ project.name }}</strong></span><span class="folio-case__counter">Case {{ i + 1 }} of {{ copy.projects.length }}</span></div>
          <img class="photolio-cover-logo" :src="'/folio-photolio/brand.jpg'" alt="Photolio brand artwork" /><h2>{{ project.title }}</h2><p>{{ project.lead }}</p>
        </div>
        <figure class="folio-stage folio-page folio-stage--photolio" :data-label="project.name + ' / Visual'" data-reveal>
          <PhotolioVisual @navigate="jump" />
        </figure>
      </div>

      <div v-if="project.id === 'photolio' || project.id === 'xiedao-renaissance'" :id="project.id + '-brief'" class="folio-brief folio-pad folio-page" :data-label="project.name + ' / Brief'">
        <div><h3>Brief</h3><p v-for="p in project.brief" :key="p">{{ p }}</p></div>
        <div><h3>{{ project.responseLabel }}</h3><p v-for="p in project.response" :key="p">{{ p }}</p></div>
      </div>

      <template v-if="project.id === 'photolio'">
        <FolioRailPage v-for="slide in photolioPages" :id="slide.id" :key="slide.id" :title="slide.title" :label="slide.label"
          :ratio="photolioRatio(slide.id)">
          <template #context><p class="folio-rail-page__context">Photolio</p></template>
          <p v-for="p in slide.paragraphs" :key="p">{{ p }}</p>
          <p v-if="slide.caption" class="folio-rail-page__note">{{ slide.caption }}</p>
          <template v-if="slide.siteLink || slide.openApp" #actions>
            <a v-if="slide.siteLink" href="/about.html?lang=en#about" target="_blank" rel="noopener">Explore the product website <span aria-hidden="true">↗</span></a>
            <component v-if="slide.openApp" :is="'button'" type="button" @click="openPhotolio = true">Open app</component>
          </template>
        </FolioRailPage>
      </template>
      <XiedaoFeatures v-if="project.id === 'xiedao-renaissance'" :research="project.themes" />
      <template v-if="project.id === 'miaozhuang'">
        <FolioRailPage v-for="(scene, index) in renovationScenes" :id="scene.id" :key="scene.id" :title="scene.title"
          :label="'MIAOZER / ' + scene.name" :aliases="index === 0 ? ['miaozhuang-brief', ...(scene.aliases ?? [])] : scene.aliases" film>
          <template #context><p class="folio-rail-page__context"><time>{{ timeLabel(scene.from) }}</time>{{ scene.name }}</p></template>
          <p>{{ scene.description }}</p>
        </FolioRailPage>
      </template>
      <div :id="project.id + '-details'" class="folio-details folio-pad folio-page" :data-label="project.name + ' / Details'"><h3>Project details</h3>
        <dl><div v-for="detail in project.details" :key="detail[0]"><dt>{{ detail[0] }}</dt><dd>{{ detail[1] }}</dd></div></dl>
        <details v-if="project.id === 'miaozhuang'" class="miao-project-brief">
          <summary>Project brief and collaboration</summary>
          <p v-for="paragraph in [...project.brief, ...project.response]" :key="paragraph">{{ paragraph }}</p>
        </details>
        <div v-if="project.id === 'photolio'" class="photolio-destinations"><a href="/about.html?lang=en#about" target="_blank" rel="noopener">Product website ↗</a><component :is="'button'" type="button" @click="openPhotolio = true">Open Photolio ↗</component></div>
        <div class="folio-affiliations" aria-label="Related organizations">
          <span>Related organizations</span>
          <strong v-for="organization in affiliations[project.id]" :key="organization.name" :class="{'folio-affiliation--wordmark':!organization.logo}" :data-organization="organization.name">
            <img v-if="organization.logo" :src="organization.logo" :alt="organization.name" loading="lazy" />
            <span v-if="organization.logo" class="photolio-organization-name">{{ organization.name }}</span>
            <template v-else>{{ organization.name }}</template>
          </strong>
        </div>
      <PageActions :actions="[{ target: copy.projects[i + 1]?.id || 'archive', title: copy.projects[i + 1]?.name || ARCHIVE_TITLE, eyebrow: 'Continue', arrow: '↘' }]" @navigate="jump" />
      </div>
    </article>

    <div v-if="presentation" class="folio-presentation" :class="'folio-presentation--' + presentation.project"
      :style="{ clipPath: presentation.top || presentation.bottom ? `inset(${presentation.top}px 0 ${presentation.bottom}px)` : undefined }">
      <RenovationFilm v-if="filmVisible" :page="presentation.page" @chapter="navigateFilm" />
      <FolioProjectRail v-else-if="activeItem" :key="presentation.project" :items="currentReel" :selected="activeItem.id" @select="selectItem">
        <template #default="{ item }">
          <XiedaoRevision v-if="item.id === 'xiedao-renaissance-theme-1'" />
          <PhotolioContinuity v-else-if="item.railFrame === 'server'" />
          <template v-else-if="item.railFrame === 'dual-phone' && item.pair">
            <figure v-for="shot in item.pair" :key="shot.url" class="folio-dual-phones__item">
              <PhoneFrame>
                <component :is="'button'" type="button" class="folio-reel-open" data-folio-cursor="dot"
                  :aria-label="'View original image: ' + shot.title" @click="image = shot.url">
                  <img :src="shot.url" :alt="shot.title" :width="shot.width" :height="shot.height" draggable="false" />
                </component>
              </PhoneFrame>
              <figcaption>{{ shot.label }}</figcaption>
            </figure>
          </template>
          <FolioReelVideo v-else-if="item.video" :key="item.id" ref="railPlayer" :src="item.video" :poster="item.url"
            :title="item.title" :width="item.width" :height="item.height" @time="workflowTime = $event" />
          <component v-else :is="'button'" type="button" class="folio-reel-open" data-folio-cursor="dot" :aria-label="'View original image: ' + item.title"
            @click="image = item.url">
            <img :src="item.url" :alt="item.title" :width="item.width" :height="item.height" draggable="false" />
          </component>
        </template>
      </FolioProjectRail>
    </div>

    <section v-if="labMode" id="media-samples" tabindex="-1" class="folio-samples folio-pad folio-page" data-label="Media samples">
      <div class="folio-eyebrow"><span>Reader test</span><span>Sample media</span></div>
      <h2>Media previews</h2>
      <div class="folio-samples__grid">
        <article>
          <component :is="'button'" type="button" class="folio-sample-open folio-image-trigger" @click="image = sampleImage">
            <img :src="sampleImage" alt="" /><span>Fullscreen preview · Image ↗</span>
          </component>
          <a :href="sampleImage" download aria-label="Download sample image">↓</a>
        </article>
        <article>
          <component :is="'button'" type="button" class="folio-sample-open" @click="video = { url: sampleVideo, title: 'Sample video' }">
            <component :is="'video'" class="folio-cover-video" :src="sampleVideo" preload="metadata" muted playsinline data-media-autoplay="false" />
            <span>Fullscreen preview · Video ↗</span>
          </component>
          <a :href="sampleVideo" download aria-label="Download sample video">↓</a>
        </article>
        <article>
          <component :is="'button'" type="button" class="folio-sample-open" @click="reading = 'sample'">
            <DocumentPreview :src="sampleDocument" kind="pdf" title="Sample PDF" cover aria-hidden="true" />
            <span>Fullscreen preview · PDF ↗</span>
          </component>
          <a :href="sampleDocument" download aria-label="Download sample PDF">↓</a>
        </article>
      </div>
    </section>
    <DesignLab v-if="labMode" @navigate="labNavigate" />
    <ArchiveReader v-if="!labMode" v-model:fullscreen="archiveFullscreen" />

    <FolioAbout v-if="!labMode" @resume="reading = 'resume'" @top="jump('top')" />

    <Transition name="folio-dialog">
      <SpaceDialog v-if="reading" :class="{ 'folio-fullscreen-dialog': reading === 'sample' }" :title="readingTitle" reader @close="reading = null">
        <DocumentPreview :src="readingUrl" kind="pdf" :title="readingTitle" @escape="reading = null" />
        <template #footer>
          <a v-if="reading === 'sample'" :href="readingUrl" download>Download sample PDF ↓</a>
          <a v-else :href="readingUrl" target="_blank" rel="noopener noreferrer">Download résumé · PDF ↗</a>
        </template>
      </SpaceDialog>
    </Transition>
    <div v-if="video" class="folio-video-dialog">
      <SpaceDialog :title="video.title" wide class="folio-fullscreen-dialog" @close="video = null">
        <component :is="'video'" class="folio-player" :src="video.url" controls controlslist="nofullscreen" playsinline autoplay muted data-media-autoplay="false" @loadedmetadata="seekFullscreenVideo" />
        <template #footer><a :href="video.url" download target="_blank" rel="noopener noreferrer">Download video ↓</a></template>
      </SpaceDialog>
    </div>
    <Teleport v-if="image" to="body">
      <H5ImagePreview :visible="true" :urls="gallery" :initial-idx="gallery.indexOf(image)" @close="image = ''" />
    </Teleport>
    <SpaceDialog v-if="openPhotolio" title="Open Photolio" @close="openPhotolio = false">
      <div class="photolio-open-options"><div><strong>WeChat mini program</strong><p>Scan with WeChat, or press and hold to recognize the code.</p><img :src="'/about/miniprogram-qr.png'" alt="Photolio WeChat mini program code" /></div><a href="/#/pages/index/index" target="_blank" rel="noopener">Open the web app <span aria-hidden="true">↗</span></a></div>
    </SpaceDialog>
  </main>
</template>

<style scoped>
:is(.folio-case--xiedao-renaissance, .folio-case--brookline) :deep(.folio-affiliations > span),
:is(.folio-case--xiedao-renaissance, .folio-case--brookline) :deep(.folio-page-actions__eyebrow) {
  font: 650 .875rem/1.35 var(--folio-sans);
  letter-spacing: 0;
  text-transform: none;
}
</style>
