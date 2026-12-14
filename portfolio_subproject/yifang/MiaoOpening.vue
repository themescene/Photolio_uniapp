<script setup lang="ts">
defineProps<{ lead: string }>()
const emit = defineEmits<{ navigate: [target: string] }>()
</script>

<template>
  <section class="mz-opening folio-page folio-pad" data-label="MIAOZER">
    <div class="mz-opening__type">
      <p class="mz-opening__name">MIAOZER</p>
      <h2>ROOM<br /><span>BY ROOM.</span></h2>
      <p class="mz-opening__lead">{{ lead }}</p>
      <div class="mz-opening__actions">
        <component :is="'button'" type="button" class="mz-opening__action" @click="emit('navigate', 'miaozhuang-film-search')">
          Watch the recording <span aria-hidden="true">↓</span>
        </component>
        <component :is="'button'" type="button" class="mz-opening__action" @click="emit('navigate', 'miaozhuang-film-plan')">
          Go to the diary <span>0:56</span>
        </component>
      </div>
    </div>
    <figure class="mz-opening__work">
      <img :src="'/folio-miaozer/bathroom-cover.webp'" width="648" height="1105" loading="lazy"
        alt="A tiled bathroom and vanity, from a worker’s portfolio in MIAOZER." />
      <figcaption>Past work shown in a worker’s portfolio.</figcaption>
    </figure>
  </section>
</template>

<style scoped>
.mz-opening {
  display: grid;
  grid-template-columns: minmax(0,1fr) minmax(0,1fr);
  align-items: center;
  gap: clamp(30px,7vw,114px);
  padding-block: clamp(30px,7dvh,68px);
  background: #3b2115;
  color: #ffe4cf;
}
.mz-opening__type { min-width: 0; }
.mz-opening__name {
  width: fit-content;
  border-top: 2px solid #ff9a48;
  padding-top: 7px;
  font-size: .9rem;
  font-weight: 700;
  letter-spacing: .055em;
}
.folio-site .mz-opening h2 {
  margin: 23px 0;
  font-size: clamp(53px,8.4vw,134px);
  font-weight: 800;
  line-height: .84;
  letter-spacing: -.063em;
}
.mz-opening h2 span { display: block; color: #ff9a48; }
.mz-opening__lead { font-size: clamp(16px,1.55vw,22px); line-height: 1.45; max-width: 34ch; }
.mz-opening__actions { display: flex; flex-wrap: wrap; gap: 0 22px; margin-top: 14px; }
.folio-site .mz-opening__action[type="button"] {
  min-height: 47px;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #ff9a48a3;
  color: #ffe4cf;
  font-weight: 650;
}
.mz-opening__action span { color: #ff9a48; }
.folio-site .mz-opening__action:hover { color: #ffb57a; }
.mz-opening__work { width: min(100%,calc((var(--folio-view) - 122px) * .8),530px); justify-self: end; }
.mz-opening__work img {
  display: block;
  width: 100%;
  aspect-ratio: .8;
  height: auto;
  object-fit: cover;
  object-position: center 54%;
  border: 1px solid #ffe0c66b;
  background: #251910;
}
.mz-opening__work figcaption { margin-top: 8px; font-size: .84rem; color: #efceb8; }
.folio-site .mz-opening button:focus-visible { outline-color: #ffb57a; }
@media (orientation: portrait) {
  .mz-opening { grid-template-columns: minmax(0,1fr); align-content: center; gap: 26px; padding-block: 24px; }
  .folio-site .mz-opening h2 { margin: 16px 0; font-size: clamp(48px,14vw,84px); }
  .mz-opening__lead { line-height: 1.4; max-width: 38ch; }
  .mz-opening__actions { margin-top: 9px; }
  .mz-opening__work { width: min(100%,440px); justify-self: start; }
  .mz-opening__work img { aspect-ratio: 1.08; }
}
</style>
