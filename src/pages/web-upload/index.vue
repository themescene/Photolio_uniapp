<script setup lang="ts">
import { getCurrentInstance, ref } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import { STATIC_BASE } from '@/config/env'
import { t } from '@/i18n'

const src = ref('')
const page = getCurrentInstance()?.proxy as { getOpenerEventChannel?: () => { emit(name: string): void } } | null
onLoad(options => {
  const id = options?.id || '', ticket = options?.ticket || ''
  if (/^[a-f0-9]{32}$/.test(id) && /^[A-Za-z0-9_-]{43}$/.test(ticket)) {
    src.value = `${STATIC_BASE}/mini-upload/#${id}.${ticket}`
  }
})
onUnload(() => { page?.getOpenerEventChannel?.().emit('handoffReturn') })
</script>

<template>
  <web-view v-if="src" :src="src" />
  <view v-else>{{ t('无法打开原图上传，请重试') }}</view>
</template>
