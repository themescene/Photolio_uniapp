import { ref } from 'vue'
import { createUploadHandoff, readUploadHandoff, type HandoffMedia } from '@/api/uploadHandoff'
import { ApiError } from '@/api/request'
import { useAuthStore } from '@/stores/auth'
import { t } from '@/i18n'

export function useMiniUploadHandoff() {
  const auth = useAuthStore()
  const busy = ref(false)
  let handoff: { id: string; ticket: string; token: string | null; scope: 'memory' | 'album' } | null = null

  async function start(scope: 'memory' | 'album', limits: { image_limit: number; video_limit: number }, receive: (items: HandoffMedia[]) => void | Promise<void>) {
    if (busy.value || !auth.isLoggedIn) return
    const token = auth.token
    busy.value = true
    try {
      if (!handoff || handoff.token !== token || handoff.scope !== scope) {
        const ticket = await createUploadHandoff(scope, limits)
        if (token !== auth.token) return
        handoff = { ...ticket, token, scope }
      }
      const active = handoff
      const pull = async () => {
        if (active !== handoff || token !== auth.token) return
        try {
          const result = await readUploadHandoff(active.id)
          if (!result.finished || active !== handoff || token !== auth.token) return
          await receive(result.media)
          handoff = null
        } catch (error) {
          if (error instanceof ApiError && error.httpCode === 404) handoff = null
          uni.showToast({ title: t('读取网页上传结果失败，请重试'), icon: 'none' })
        }
      }
      const existing = await readUploadHandoff(active.id)
      if (existing.finished) { await pull(); return }
      await new Promise<void>((resolve, reject) => uni.navigateTo({
        url: `/pages/web-upload/index?id=${active.id}&ticket=${active.ticket}`,
        events: { handoffReturn: () => { void pull().finally(resolve) } },
        fail: reject,
      }))
    } catch (error) {
      if (error instanceof ApiError && error.httpCode === 404) handoff = null
      uni.showToast({ title: t('无法打开原图上传，请重试'), icon: 'none' })
    } finally { busy.value = false }
  }

  function forget() { handoff = null }
  return { busy, start, forget }
}
