<script setup lang="ts">
defineProps<{
  id: string
  label: string
  title: string
  ratio?: number
  film?: boolean
  aliases?: readonly string[]
}>()
</script>

<template>
  <section :id="id" tabindex="-1" class="folio-rail-page folio-page"
    :class="{ 'folio-rail-page--film': film }" :data-label="label" data-folio-stage
    :data-folio-aliases="aliases?.join(' ')" :aria-labelledby="id + '-title'"
    :style="ratio ? { '--reel-ratio': ratio } : undefined">
    <div class="folio-rail-page__copy">
      <slot name="context" />
      <h3 :id="id + '-title'">{{ title }}</h3>
      <div class="folio-rail-page__body"><slot /></div>
      <div v-if="$slots.actions" class="folio-rail-page__actions"><slot name="actions" /></div>
    </div>
  </section>
</template>
