<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useEvidenceFilm } from './useEvidenceFilm'

const { player, started, unavailable, playing, playFrom } = useEvidenceFilm('/folio-xiedao/revision.mp4')
const film = ref<HTMLElement | null>(null)
const evidence = ref<HTMLElement | null>(null)
const reviewing = ref(false)
const playButton = ref<HTMLButtonElement | null>(null)
const actions = ref<HTMLElement | null>(null)

async function showEvidence(automatic = false) {
  const video = player.value
  if (!video || (automatic && (document.hidden || document.fullscreenElement || document.pictureInPictureElement))) return
  const moveFocus = !automatic || [film.value, actions.value].some(node => node?.contains(document.activeElement))
  video.pause()
  reviewing.value = true
  await nextTick()
  if (moveFocus) evidence.value?.focus({ preventScroll: true })
}

function toggleFilm() {
  if (playing.value) player.value?.pause()
  else playFrom(player.value?.ended ? 0 : undefined)
}

async function replay() {
  reviewing.value = false
  await nextTick()
  playButton.value?.focus({ preventScroll: true })
  playFrom(0)
}
</script>

<template>
    <div class="xd-revision">
      <div class="revision-canvas">
        <Transition name="revision-swap">
          <div v-show="!reviewing" :inert="reviewing" ref="film" class="revision-film">
            <component :is="'video'" ref="player" class="revision-video"
              poster="/folio-xiedao/revision-poster.webp" preload="none" muted playsinline data-playback-owner="component"
              aria-label="Writing request and proposed edits, with the writer’s decision pending"
              @play="playing = true" @pause="playing = false" @ended="playing = false; showEvidence(true)" @error="unavailable = true" />
          </div>
        </Transition>

        <Transition name="revision-swap">
          <div v-show="reviewing" :inert="!reviewing" ref="evidence" tabindex="-1" class="revision-evidence" aria-labelledby="revision-state">
            <div class="revision-request">
              <span id="revision-state">Awaiting the writer</span>
              <p><strong>Writer’s request</strong> “Write this week’s games roundup using the template.”</p>
            </div>
            <div class="revision-change">
              <div class="revision-removal">
                <span>− Remove</span>
                <del lang="zh-CN">[具体游戏名称]</del>
                <p>[specific game title]</p>
              </div>
              <div class="revision-addition">
                <span>+ Add</span>
                <ins lang="zh-CN">《魔兽世界》</ins>
                <p>World of Warcraft</p>
              </div>
            </div>
            <div class="revision-choice">
              <p>The writer can <strong>accept</strong> or <strong>discard</strong> the suggested edit.</p>
              <img :src="'/folio-xiedao/revision-controls.webp'" width="300" height="58"
                alt="Accept and discard controls in the recorded interface" />
            </div>
          </div>
        </Transition>
      </div>
      <div ref="actions" class="revision-actions">
        <template v-if="!reviewing">
          <component :is="'button'" ref="playButton" type="button" @click="toggleFilm">
            {{ playing ? 'Pause demo' : unavailable ? 'Retry demo' : started ? (player?.ended ? 'Replay demo' : 'Resume demo') : 'Play revision demo' }}
          </component>
          <component :is="'button'" type="button" @click="showEvidence()">Inspect the proposed edit</component>
        </template>
        <component v-else :is="'button'" type="button" @click="replay">Replay revision demo</component>
      </div>
      <p v-if="unavailable && !reviewing" class="revision-status" role="status">Video unavailable. The proposed edit is still available to inspect.</p>
    </div>
</template>

<style scoped>
.xd-revision { position: relative; container-type: inline-size; }
.revision-canvas {
  position: relative;
  aspect-ratio: 16 / 9;
  isolation: isolate;
}
.revision-film, .revision-evidence { position: absolute; inset: 0; min-width: 0; }
.revision-actions {
  position: absolute;
  z-index: 2;
  inset: auto 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0 16px;
  padding-inline: clamp(10px, 2cqw, 20px);
  background: #18202af2;
  color: #f7f8fc;
}
.folio-site .revision-actions [type="button"] { min-height: 43px; font-size: .83rem; font-weight: 650; }
.folio-site .revision-actions [type="button"]:hover { color: #cde3ff; text-decoration: underline; }
.revision-swap-enter-active { transition: opacity .26s ease, transform .26s ease; }
.revision-swap-leave-active { z-index: 1; pointer-events: none; transition: opacity .18s ease; }
.revision-swap-enter-from { opacity: 0; transform: translateY(9px); }
.revision-swap-leave-to { opacity: 0; }
.revision-video {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: contain;
  background: #171b24;
}
.revision-evidence {
  display: grid;
  align-content: start;
  gap: clamp(6px, 3cqw, 28px);
  min-height: 0;
  padding: clamp(10px, 4cqw, 34px) clamp(10px, 4cqw, 34px) 47px;
  background: #f7f7f3;
  color: #252b36;
}
.revision-request { display: grid; gap: 2px; font-size: clamp(.71rem, 2.5cqw, 1rem); }
.revision-request > span { font-weight: 700; color: #45556d; }
.revision-request strong { margin-right: .35em; }
.revision-change {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-block: 1px solid #bac3cc;
}
.revision-change > div { min-width: 0; padding-block: clamp(9px, 2vw, 28px); line-height: 1.35; }
.revision-removal { color: #7c3039; padding-right: 10px; }
.revision-addition { color: #21543e; border-left: 1px solid #bac3cc; padding-left: clamp(9px, 2vw, 28px); }
.revision-change :is(del, ins) {
  display: block;
  font-size: clamp(1rem, 6cqw, 2.85rem);
  font-weight: 720;
  overflow-wrap: anywhere;
}
.revision-change span, .revision-change p, .revision-choice, .revision-status { font-size: clamp(.66rem, 2.25cqw, .875rem); }
.revision-choice { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 16px; }
.revision-choice img { display: block; width: min(142px, 100%); height: auto; }
.revision-status { position: absolute; top: 4%; left: 4%; background: #18202a; color: #fff; padding: 6px 8px; }

@container (max-width: 455px) {
  .revision-evidence { gap: 3px; padding-top: 6px; }
  .revision-request, .revision-choice { line-height: 1.2; }
  .revision-request { gap: 1px; }
  .revision-change > div { padding-block: 3px; line-height: 1.19; }
  .revision-choice img { display: none; }
  .folio-site .revision-actions [type="button"] { min-height: 34px; font-size: .73rem; }
}
@media (prefers-reduced-motion: reduce) {
  .revision-swap-enter-active, .revision-swap-leave-active { transition: none; }
  .revision-swap-enter-from { transform: none; }
}
</style>
