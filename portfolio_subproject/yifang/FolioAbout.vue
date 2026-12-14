<script setup lang="ts">
import copy from './copy.json'
import FolioEmblem from './FolioEmblem.vue'

const emit = defineEmits<{
  resume: []
  top: []
}>()

const experience = [
  {
    org: 'Zouxing AI',
    detail: 'Co-founder & CTO, MiraclePlus-backed — Photolio, MIAOZER, Xiedao',
    period: '2025 – Present',
  },
  {
    org: 'Brookline Interactive Group',
    detail: 'Media Intern — Live production, editing & Python workflow automation',
    period: 'Summer 2025',
  },
  {
    org: 'Pulse Media',
    detail: 'Production Intern — Multi-camera studio shoots & networked PTZ systems',
    period: 'Spring 2025',
  },
  {
    org: 'Hult Prize / Sourcing at MAGIC',
    detail: 'On-campus Media Group Director & international trade coordinator',
    period: '2023 – 2024',
  },
]

const education = [
  {
    org: 'Boston University',
    detail: 'B.S. in Media Science',
    period: '2024 – 2027',
  },
  {
    org: 'The George Washington University',
    detail: 'Journalism & Mass Communication — Dean’s List (2023, 2024)',
    period: '2022 – 2024',
  },
]

const practice = [
  { label: 'Product & Code', items: 'Vue 3, TypeScript, Swift, Kotlin, Python, FastAPI, LLM workflows' },
  { label: 'Media & Production', items: 'Multi-camera live direction, PTZ, Broadcast Pix, DaVinci Resolve, Premiere Pro' },
]
</script>

<template>
  <section id="about" tabindex="-1" class="folio-about folio-pad folio-page" data-label="About">
    <div class="folio-eyebrow">
      <span>06 / About</span>
      <span>Brookline, MA</span>
    </div>

    <div class="folio-about__grid">
      <div class="folio-about__story">
        <div class="folio-about__heading">
          <FolioEmblem :size="52" />
          <h2>Yifang Wang<span>.</span></h2>
        </div>
        <div class="folio-about__bio">
          <p v-for="(paragraph, i) in copy.about" :key="paragraph" :class="{ 'folio-about__lead': i === 0 }">{{ paragraph }}</p>
        </div>
        <div class="folio-about__actions">
          <component :is="'button'" type="button" class="folio-about__resume" @click="emit('resume')">
            Open résumé <span aria-hidden="true">↗</span>
          </component>
          <a class="folio-about__email" href="mailto:yifangw9@gmail.com">
            yifangw9@gmail.com <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div class="folio-about__ledger" aria-label="Background summary">
        <div class="folio-about__group">
          <h3>Experience</h3>
          <ul>
            <li v-for="item in experience" :key="item.org">
              <div class="folio-about__item-main">
                <strong>{{ item.org }}</strong>
                <span>{{ item.detail }}</span>
              </div>
              <span class="folio-about__period">{{ item.period }}</span>
            </li>
          </ul>
        </div>

        <div class="folio-about__group">
          <h3>Education</h3>
          <ul>
            <li v-for="item in education" :key="item.org">
              <div class="folio-about__item-main">
                <strong>{{ item.org }}</strong>
                <span>{{ item.detail }}</span>
              </div>
              <span class="folio-about__period">{{ item.period }}</span>
            </li>
          </ul>
        </div>

        <div class="folio-about__group">
          <h3>Practice</h3>
          <dl class="folio-about__practice">
            <div v-for="row in practice" :key="row.label">
              <dt>{{ row.label }}</dt>
              <dd>{{ row.items }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>

    <footer>
      <span>{{ copy.credit }}</span>
      <component :is="'button'" type="button" class="folio-about__top" @click="emit('top')">
        Back to top <span aria-hidden="true">↑</span>
      </component>
    </footer>
  </section>
</template>
