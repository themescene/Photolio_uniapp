<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { locale, t } from '@/i18n'
import { organizeAlbumJourney, readAlbumJourney, transcribeJourneyNote, type AlbumJourneyResult } from '@/api/albumJourney'
import { ApiError } from '@/api/request'
import { type JourneyMedia, projectJourney } from '@/features/album/journey'
import { useAuthStore } from '@/stores/auth'
import { useRecorder } from '@/composables/useRecorder'
import { ensureVoiceConsent } from '@/utils/voice-consent'
import { GEONAMES_SOURCE_URL, OPENSTREETMAP_SOURCE_URL } from '@/config/env'
import { logger } from '@/utils/logger'
import SvgIcon from '@/components/SvgIcon.vue'

// 录音交互沿用 annualreport/src/views/UploadView.vue，转写仅填入整理备注。
const props = defineProps<{
  albumId: string; active: boolean; result: AlbumJourneyResult | null; media: JourneyMedia[];
  canEdit: boolean; refreshKey: number; selectionMode: boolean; selected: Set<string>;
}>()
const emit = defineEmits<{
  (event: 'update:result', value: AlbumJourneyResult | null): void;
  (event: 'pick', url: string, imageOrder: string[]): void;
  (event: 'hold', url: string): void;
  (event: 'thumbnail-error', url: string): void;
}>()

const auth = useAuthStore()
const note = ref(''), includeNote = ref(false), vision = ref(false), optionsOpen = ref(false)
const organizing = ref(false), transcribing = ref(false), requestingMic = ref(false)
const error = ref(''), voiceError = ref('')
const reading = ref(false), readError = ref(false)
let readSequence = 0
const expanded = ref<Set<number>>(new Set())
let voiceEpoch = 0
let recordingSession: { album: string; token: string | null } | null = null
const recorder = useRecorder({
  onAudioReady: async ({ tempFilePath }) => {
    const session = recordingSession
    recordingSession = null
    if (!session || session.album !== props.albumId || session.token !== auth.token || !props.active || transcribing.value) return
    const epoch = voiceEpoch, token = auth.token, albumId = props.albumId
    const current = () => epoch === voiceEpoch && token === auth.token && albumId === props.albumId
    transcribing.value = true
    voiceError.value = ''
    try {
      const { text } = await transcribeJourneyNote(albumId, tempFilePath)
      if (current()) note.value = [note.value.trim(), text].filter(Boolean).join('\n').slice(0, 800)
    } catch (err) {
      if (current()) voiceError.value = '语音转写失败，请重试或输入文字'
      logger.warn('[album-journey] transcription failed', { code: err instanceof ApiError ? err.httpCode : undefined })
    } finally { if (current()) transcribing.value = false }
  },
  onError: message => { if (props.active) voiceError.value = message },
})
const recorderBusy = computed(() => requestingMic.value || transcribing.value
  || ('starting' in recorder && recorder.starting?.value) || ('finishing' in recorder && recorder.finishing?.value))
const projection = computed(() => props.result ? projectJourney(props.result, props.media) : null)
const timeline = computed(() => {
  if (!projection.value) return []
  const { stops, unassigned } = projection.value
  return [...stops, ...(unassigned.length ? [{ label: '', date: '', place_evidence: null, items: unassigned }] : [])]
})
const osmPlaceShown = computed(() => timeline.value.some(stop => stop.place_evidence === 'gps-boundary' || stop.place_evidence === 'gps-nearby'))
const geoNamesShown = computed(() => timeline.value.some(stop => stop.place_evidence === 'city' || stop.place_evidence === 'gps-gazetteer'))
const previewOrder = computed(() => timeline.value.flatMap(stop => stop.items.filter(item => item.kind === 'image').map(item => item.url)))
const tripTitle = computed(() => {
  const names = projection.value?.stops.map(stop => stop.label).filter(Boolean) || []
  if (!names.length) return ''
  return names[0] === names[names.length - 1] ? names[0] : `${names[0]} → ${names[names.length - 1]}`
})

watch(() => props.active, active => {
  if (!active) { recordingSession = null; recorder.stopRecording() }
})
watch(() => [props.albumId, auth.token], () => {
  ++readSequence
  ++voiceEpoch
  organizing.value = false
  reading.value = false
  readError.value = false
  error.value = ''
  recordingSession = null
  recorder.stopRecording()
  requestingMic.value = false
  transcribing.value = false
  note.value = ''
  includeNote.value = false
  vision.value = false
  voiceError.value = ''
})

async function readCloud() {
  if (!props.active || !props.albumId || organizing.value) return
  const album = props.albumId, token = auth.token, sequence = ++readSequence
  const current = () => sequence === readSequence && album === props.albumId && token === auth.token
  reading.value = true
  readError.value = false
  try {
    const { result } = await readAlbumJourney(album)
    if (current()) emit('update:result', result)
  } catch (err) {
    if (!current()) return
    if (err instanceof ApiError && [401, 403, 404].includes(err.httpCode)) emit('update:result', null)
    readError.value = true
    logger.warn('[album-journey] cloud read failed', { code: err instanceof ApiError ? err.httpCode : undefined })
  } finally { if (current()) reading.value = false }
}

watch(() => [props.active, props.albumId, auth.token, props.refreshKey], readCloud, { immediate: true })

async function organize() {
  if (!auth.isLoggedIn || !props.canEdit || organizing.value || recorderBusy.value || recorder.isRecording.value || !props.active) return
  const album = props.albumId, token = auth.token, language = locale.value, generation = ++readSequence
  const current = () => generation === readSequence && album === props.albumId && token === auth.token
  organizing.value = true
  reading.value = false
  readError.value = false
  error.value = ''
  try {
    const result = await organizeAlbumJourney(album, { note: includeNote.value ? note.value.trim() : '', vision: vision.value, lang: language })
    if (!current()) return
    expanded.value = new Set()
    optionsOpen.value = false
    emit('update:result', result)
  } catch (err) {
    if (!current()) return
    const code = err instanceof ApiError ? err.httpCode : undefined
    error.value = code === 429 ? '旅途正在整理，请稍后再试' : code === 403 ? '无权访问此相册' : '暂时无法整理旅途，请重试'
    logger.warn('[album-journey] request failed', { code })
  } finally { if (current()) organizing.value = false }
}

async function toggleRecording() {
  if (recorder.isRecording.value) { recorder.stopRecording(); return }
  if (!auth.isLoggedIn || !props.canEdit || !includeNote.value || organizing.value || recorderBusy.value || !props.active) return
  requestingMic.value = true
  voiceError.value = ''
  const epoch = voiceEpoch
  try {
    if (await ensureVoiceConsent('transcription') && props.active && epoch === voiceEpoch) {
      recordingSession = { album: props.albumId, token: auth.token }
      await recorder.startRecording()
    }
  } finally { if (epoch === voiceEpoch) requestingMic.value = false }
}

function updateOptions(event: { detail: { value: string[] } }) {
  vision.value = event.detail.value.includes('vision')
  includeNote.value = event.detail.value.includes('note')
}
function expand(index: number) { expanded.value = new Set([...expanded.value, index]) }
</script>

<template>
  <view class="journey">
    <view class="journey-controls">
      <view class="journey-heading">
        <view>
          <text class="journey-title">{{ t('旅途足迹') }}</text>
          <text class="journey-caption">{{ t('按拍摄时间和地点，把沿途的照片排成一条线。') }}</text>
        </view>
        <button v-if="canEdit" class="journey-action journey-action--primary" :loading="organizing"
          :disabled="reading || organizing || recorderBusy || recorder.isRecording.value" @click="organize">
          {{ t(organizing ? '正在整理旅途…' : result ? '重新整理' : '整理旅途') }}
        </button>
      </view>
      <text v-if="canEdit" class="journey-caption">{{ t('整理时会将拍摄时间和大致位置提供给千问。') }}</text>
      <text v-if="canEdit" class="journey-caption">{{ t('结果会同步给有权查看此相册的人。') }}</text>
      <template v-if="canEdit">
        <button class="journey-options-toggle" :aria-expanded="optionsOpen" :disabled="recorderBusy || recorder.isRecording.value" @click="optionsOpen = !optionsOpen">
          <text>{{ t('补充线索（可选）') }}</text>
          <view class="journey-chevron" :class="{ 'journey-chevron--open': optionsOpen }"><SvgIcon name="chevron-right" size="28rpx" /></view>
        </button>
        <view v-if="optionsOpen" class="journey-options">
          <checkbox-group @change="updateOptions">
            <label class="journey-vision"><checkbox value="vision" :checked="vision" :disabled="organizing" />
              <text>{{ t('识图补充地点线索') }}</text>
            </label>
            <text class="journey-caption">{{ t('开启后，千问会查看最多 6 张代表照片的缩小图。') }}</text>
            <label class="journey-vision"><checkbox value="note" :checked="includeNote" :disabled="organizing || recorderBusy || recorder.isRecording.value" />
              <text>{{ t('补充旅途描述') }}</text>
            </label>
          </checkbox-group>
          <template v-if="includeNote">
            <textarea v-model="note" class="journey-note" :maxlength="800" :disabled="organizing"
              :aria-label="t('旅途描述')" :placeholder="t('例如：先去了恩施大峡谷，过两天去了土司城。')" />
            <view class="journey-voice">
              <button class="journey-action journey-action--secondary" :disabled="organizing || recorderBusy" @click="toggleRecording">
                <SvgIcon name="mic" size="30rpx" />
                {{ t(recorder.isRecording.value ? '停止录音' : '语音描述') }}
              </button>
              <text v-if="recorder.isRecording.value">{{ recorder.formatRecordingTime(recorder.recordingTime.value) }}</text>
              <text v-else-if="transcribing" aria-live="polite">{{ t('正在转写你的录音…') }}</text>
            </view>
            <text v-if="voiceError" class="journey-error" role="alert">{{ t(voiceError) }}</text>
          </template>
        </view>
      </template>
      <text v-if="error" class="journey-error" role="alert">{{ t(error) }}</text>
      <text v-if="reading && !result" class="journey-caption" role="status">{{ t('正在读取旅途足迹…') }}</text>
      <button v-if="readError" class="journey-action journey-action--secondary" @click="readCloud">{{ t('读取足迹失败，点击重试') }}</button>
      <text v-if="!result && !reading && !readError && !canEdit" class="journey-caption">{{ t('此相册还没有保存的旅途足迹。') }}</text>
    </view>

    <view v-if="result && projection" class="journey-results" aria-live="polite" aria-busy="false">
      <view class="journey-summary">
        <text v-if="tripTitle" class="journey-title">{{ tripTitle }}</text>
        <text v-if="result.status === 'chronological'" class="journey-caption">{{ t('千问暂时不可用，已按拍摄时间排列。') }}</text>
        <text v-else-if="result.status === 'no_dates'" class="journey-caption">{{ t('原图缺少可用的拍摄时间，暂时排不出旅途顺序。') }}</text>
        <text v-if="result.vision_total" class="journey-caption">{{ t('已识图 {0}/{1} 张', result.vision_used, result.vision_total) }}</text>
        <text v-if="projection.hasNewMedia" class="journey-caption">{{ t('相册内容已更新，可重新整理。') }}</text>
      </view>

      <view class="journey-track" :aria-label="t('旅途足迹')">
        <view v-for="(stop, index) in timeline" :key="index" class="journey-stop" :class="{ 'journey-stop--unassigned': !stop.date }">
          <view class="journey-marker" />
          <view class="journey-stop-header">
            <text class="journey-stop-title">{{ stop.date ? stop.label || t('第 {0} 站', index + 1) : t('未归类') }}</text>
            <text class="journey-caption">{{ stop.date ? stop.date + ' · ' : '' }}{{ t('本段共 {0} 项', stop.items.length) }}</text>
            <text v-if="stop.place_evidence === 'gps-boundary'" class="journey-caption">{{ t('GPS 落在地点范围内') }}</text>
            <text v-else-if="stop.place_evidence === 'gps-nearby' || stop.place_evidence === 'gps-gazetteer'" class="journey-caption">{{ t('GPS 在标注点附近') }}</text>
          </view>
          <view class="journey-photos">
            <button v-for="item in stop.items.slice(0, expanded.has(index) ? undefined : 18)" :key="item.key"
              class="journey-photo" :class="{ 'journey-photo--selected': selectionMode && selected.has(item.url) }"
              :aria-label="item.title || t(item.kind === 'video' ? '视频' : '图片')"
              @click="emit('pick', item.url, previewOrder)" @longpress="emit('hold', item.url)">
              <image :src="item.thumbnail" mode="aspectFill" lazy-load @error="emit('thumbnail-error', item.url)" />
              <view v-if="selectionMode && selected.has(item.url)" class="journey-photo-mark"><SvgIcon name="check" size="26rpx" /></view>
              <view v-else-if="item.kind === 'video'" class="journey-photo-mark"><SvgIcon name="play" size="26rpx" /></view>
            </button>
          </view>
          <button v-if="stop.items.length > 18 && !expanded.has(index)" class="journey-action journey-action--secondary" @click="expand(index)">
            {{ t('查看全部 {0} 项', stop.items.length) }}
          </button>
        </view>
      </view>
      <view v-if="osmPlaceShown || geoNamesShown" class="journey-caption journey-attribution">
        <text>{{ t('地点数据来源') }}</text>
        <!-- #ifdef H5 -->
        <a v-if="osmPlaceShown" :href="OPENSTREETMAP_SOURCE_URL" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
        <a v-if="geoNamesShown" :href="GEONAMES_SOURCE_URL" target="_blank" rel="noopener noreferrer">GeoNames</a>
        <!-- #endif -->
        <!-- #ifndef H5 -->
        <text v-if="osmPlaceShown">© OpenStreetMap contributors</text>
        <text v-if="geoNamesShown">GeoNames</text>
        <!-- #endif -->
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
@use '@/styles/tokens.scss' as t;

.journey { padding: t.$spacing-4 0 t.$spacing-5; }
.journey-controls { padding: t.$spacing-4; border: 2rpx solid t.$color-border; border-radius: t.$radius-card; background: t.$color-surface; }
.journey-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: t.$spacing-3; }
.journey-title { display: block; color: t.$color-text; font-size: t.$font-lg; font-weight: t.$weight-bold; overflow-wrap: anywhere; }
.journey-caption { display: block; color: t.$color-text-soft; font-size: t.$font-xs; line-height: 1.5; margin-top: t.$spacing-1; }
.journey-action { display: inline-flex; align-items: center; justify-content: center; gap: t.$spacing-1; margin: 0; padding: t.$spacing-2 t.$spacing-3; min-height: 72rpx; font-size: t.$font-sm; line-height: 1.4; border-radius: t.$radius-pill; }
.journey-action--primary { background: t.$color-accent; color: t.$color-text-invert; }
.journey-action--secondary { border: 2rpx solid t.$color-border; background: t.$color-bg; color: t.$color-text; }
.journey-action[disabled] { opacity: .55; }
.journey-action::after, .journey-options-toggle::after, .journey-photo::after { border: 0; }
.journey-options-toggle { display: flex; align-items: center; justify-content: space-between; gap: t.$spacing-2; width: 100%; padding: t.$spacing-2 0 0; margin-top: t.$spacing-2; border-top: 2rpx solid t.$color-border; border-radius: 0; text-align: left; background: transparent; color: t.$color-text; font-size: t.$font-sm; }
.journey-chevron { display: flex; transform: rotate(90deg); }
.journey-chevron--open { transform: rotate(-90deg); }
.journey-options { padding-top: t.$spacing-2; }
.journey-vision, .journey-voice { display: flex; align-items: center; gap: t.$spacing-2; color: t.$color-text; font-size: t.$font-sm; }
.journey-vision { min-height: 64rpx; }
.journey-note { box-sizing: border-box; width: 100%; min-height: 128rpx; padding: t.$spacing-3; margin: t.$spacing-3 0; border: 2rpx solid t.$color-border; border-radius: t.$radius-md; background: t.$color-bg; color: t.$color-text; font-size: t.$font-sm; }
.journey-error { display: block; margin-top: t.$spacing-2; color: t.$color-danger; font-size: t.$font-sm; }
.journey-results { padding-top: t.$spacing-4; }
.journey-summary:empty { display: none; }
.journey-attribution { display: flex; flex-wrap: wrap; gap: t.$spacing-1; }
.journey-attribution a { color: inherit; }
.journey-track { position: relative; margin: t.$spacing-3 0 0 t.$spacing-2; }
.journey-stop { position: relative; padding: 0 0 t.$spacing-5 t.$spacing-4; border-left: 2rpx solid t.$color-border; }
.journey-stop:last-child { border-color: transparent; }
.journey-marker { position: absolute; top: 10rpx; left: -8rpx; width: 14rpx; height: 14rpx; border-radius: 50%; background: t.$color-accent; box-shadow: 0 0 0 5rpx t.$color-bg; }
.journey-stop--unassigned .journey-marker { background: t.$color-text-mute; }
.journey-stop-header { margin-bottom: t.$spacing-2; }
.journey-stop-title { display: block; color: t.$color-text; font-size: t.$font-md; font-weight: t.$weight-bold; overflow-wrap: anywhere; }
.journey-photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(26%, 160rpx), 1fr)); gap: t.$spacing-2; margin-bottom: t.$spacing-2; }
.journey-photo { position: relative; display: block; width: 100%; aspect-ratio: 1; margin: 0; padding: 0; border-radius: t.$radius-sm; overflow: hidden; background: t.$color-surface; }
.journey-photo image { display: block; width: 100%; height: 100%; }
.journey-photo--selected { outline: 3rpx solid t.$color-accent; }
.journey-photo-mark { position: absolute; right: t.$spacing-1; bottom: t.$spacing-1; display: grid; place-items: center; width: 42rpx; height: 42rpx; border-radius: 50%; background: t.$color-surface; color: t.$color-text; }
</style>
