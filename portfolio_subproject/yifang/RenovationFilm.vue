<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PhoneFrame from './PhoneFrame.vue'
import { renovationFilm, renovationScenes } from './renovationStory'

const props = defineProps<{ page: string }>()
const emit = defineEmits<{ chapter: [id: string, fromPlayback: boolean] }>()
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const startingTime = renovationScenes.find(scene => scene.id === props.page)?.from ?? 0
const player = ref<HTMLVideoElement | null>(null)
const position = ref(startingTime)
const duration = ref(renovationFilm.duration)
const playing = ref(false)
const ready = ref(false)
const failed = ref(false)
const didStart = ref(false)
let waitingFor: number | undefined = startingTime
let resumeAfterHidden = false
let request = 0

const current = computed(() => renovationScenes.filter(scene => scene.from <= position.value).at(-1) ?? renovationScenes[0])
const currentCue = computed(() => current.value.cues?.filter(cue => cue.from <= position.value).at(-1))
const progress = computed(() => Math.min(100, 100 * position.value / duration.value))

function timestamp(seconds: number) {
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

function setPosition(time: number, turnPage = true, fromPlayback = false) {
  const previous = current.value.id
  position.value = Math.max(0, Math.min(duration.value, time))
  const chapter = current.value.id
  if (turnPage && chapter !== props.page && (!fromPlayback || chapter !== previous)) emit('chapter', chapter, fromPlayback)
}

function seek(time: number, turnPage = true) {
  setPosition(time, turnPage)
  const video = player.value
  if (video && video.readyState > 0) {
    waitingFor = undefined
    video.currentTime = position.value
  } else {
    waitingFor = position.value
  }
}

watch(() => props.page, page => {
  if (current.value.id !== page) seek(renovationScenes.find(scene => scene.id === page)?.from ?? 0, false)
})

function metadata() {
  const video = player.value
  if (!video) return
  if (Number.isFinite(video.duration) && video.duration > 0) duration.value = video.duration
  if (waitingFor !== undefined) seek(waitingFor, false)
}

function trackTime() {
  const video = player.value
  if (video && !video.seeking && waitingFor === undefined) setPosition(video.currentTime, true, true)
}

function start() {
  const video = player.value
  if (!video) return
  const attempt = ++request
  if (failed.value) {
    waitingFor = position.value
    ready.value = false
    failed.value = false
    video.load()
  } else if (video.ended) {
    seek(0)
  }
  void video.play().catch((error: unknown) => {
    if (attempt !== request || (error instanceof DOMException && ['AbortError', 'NotAllowedError'].includes(error.name))) return
    failed.value = true
  })
}

function togglePlayback() {
  const video = player.value
  if (video?.paused) start()
  else video?.pause()
}

function chooseChapter(id: string) {
  const scene = renovationScenes.find(chapter => chapter.id === id)
  if (scene) seek(scene.from)
}

function fullscreen() {
  const video = player.value
  if (!video) return
  video.controls = true
  if (video.requestFullscreen) {
    void video.requestFullscreen().catch(() => { video.controls = false })
  } else {
    (video as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
  }
}

function syncFullscreen() {
  if (player.value && !document.fullscreenElement) player.value.controls = false
}

function visibility() {
  const video = player.value
  if (document.hidden) {
    resumeAfterHidden = !!video && !video.paused
    video?.pause()
  } else if (resumeAfterHidden) {
    resumeAfterHidden = false
    if (!motion.matches) start()
  }
}

onMounted(() => {
  if (player.value) player.value.muted = true
  if (!motion.matches && !document.hidden) start()
  document.addEventListener('visibilitychange', visibility)
  document.addEventListener('fullscreenchange', syncFullscreen)
})

onBeforeUnmount(() => {
  ++request
  player.value?.pause()
  document.removeEventListener('visibilitychange', visibility)
  document.removeEventListener('fullscreenchange', syncFullscreen)
})
</script>

<template>
  <div class="renovation-film">
    <div class="renovation-film__picture">
      <PhoneFrame>
        <div class="renovation-film__screen" :style="{ aspectRatio: renovationFilm.width + ' / ' + renovationFilm.height }">
          <img v-if="!ready || failed" class="renovation-film__poster" :src="current.poster" alt="" />
          <component :is="'video'" ref="player" class="renovation-film__media" :src="renovationFilm.src" :class="{ 'is-ready': ready && !failed }"
            :width="renovationFilm.width" :height="renovationFilm.height" aria-label="MIAOZER WeChat test recording"
            muted playsinline preload="metadata" data-playback-owner="component" data-media-autoplay="false"
            @loadedmetadata="metadata" @loadeddata="ready = true" @timeupdate="trackTime" @seeked="trackTime"
            @playing="playing = true; didStart = true" @pause="playing = false" @ended="playing = false; trackTime()"
            @error="failed = true; playing = false"
            @webkitendfullscreen="syncFullscreen" />
        </div>
      </PhoneFrame>
    </div>

    <nav class="renovation-film__chapters" aria-label="Recording chapters">
      <header><strong>Recording chapters</strong><span>WeChat test recording</span></header>
      <ol>
        <li v-for="scene in renovationScenes" :key="scene.id">
          <component :is="'button'" type="button" :aria-current="scene.id === current.id ? 'step' : undefined"
            @click="chooseChapter(scene.id)">
            <span>{{ timestamp(scene.from) }}</span><span>{{ scene.name }}</span>
          </component>
          <div v-if="scene.cues?.length" class="renovation-film__cue-row"
            :class="{ 'is-expanded': scene.id === current.id && currentCue }">
            <div class="renovation-film__cue-clip">
              <Transition name="renovation-cue" mode="out-in">
                <p v-if="scene.id === current.id && currentCue" :key="currentCue.from" class="renovation-film__cue">
                  <span>On screen</span>{{ currentCue.text }}
                </p>
              </Transition>
            </div>
          </div>
        </li>
      </ol>
    </nav>

    <div class="renovation-film__transport" :style="{ '--film-progress': progress + '%' }">
      <p v-if="failed" class="renovation-film__status" role="status">The recording couldn’t load. Retry playback or read the current chapter.</p>
      <div class="renovation-film__seek">
        <div class="renovation-film__ticks" aria-hidden="true">
          <i v-for="scene in renovationScenes" :key="scene.id" :style="{ left: 100 * scene.from / duration + '%' }"></i>
        </div>
        <component :is="'input'" class="renovation-film__slider" type="range" min="0" :max="duration" step=".01" :value="position" aria-label="Recording progress"
          data-folio-cursor="dot"
          :aria-valuetext="timestamp(position) + ' of ' + timestamp(Math.round(duration))"
          @input="seek(Number(($event.target as HTMLInputElement).value))" />
      </div>
      <div class="renovation-film__controls">
        <component :is="'button'" type="button" class="renovation-film__play" @click="togglePlayback">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path :d="playing ? 'M4 3h3v10H4zM9 3h3v10H9z' : 'M5 3l8 5-8 5z'" />
          </svg>
          {{ failed ? 'Retry' : playing ? 'Pause' : player?.ended ? 'Replay' : didStart ? 'Resume' : 'Play' }}
        </component>
        <span class="renovation-film__time">{{ timestamp(position) }} / {{ timestamp(Math.round(duration)) }}</span>
        <component :is="'label'" class="renovation-film__select">
          <span class="folio-sr">Jump to a chapter</span>
          <select :value="current.id" @change="chooseChapter(($event.target as HTMLSelectElement).value)">
            <option v-for="scene in renovationScenes" :key="scene.id" :value="scene.id">{{ timestamp(scene.from) }} · {{ scene.name }}</option>
          </select>
        </component>
        <component :is="'button'" type="button" class="renovation-film__fullscreen" aria-label="Open recording fullscreen" @click="fullscreen">
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="M6 2H2v4m8-4h4v4m0 4v4h-4m-4 0H2v-4" />
          </svg>
        </component>
      </div>
    </div>
  </div>
</template>

