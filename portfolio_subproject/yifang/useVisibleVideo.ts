import { onMounted, onUnmounted, type Ref } from 'vue'

/** Each demo owns its playback; the shared viewport player must skip it. */
export function useVisibleVideo(player: Ref<HTMLVideoElement | null>) {
  let observer: IntersectionObserver | undefined
  let visible = false
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function update() {
    const video = player.value
    if (!video) return
    if (visible && !document.hidden && !reduced.matches) void video.play().catch(() => {})
    else video.pause()
  }
  onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .25
      update()
    }, { threshold: [0, .25] })
    if (player.value) observer.observe(player.value)
    document.addEventListener('visibilitychange', update)
    reduced.addEventListener('change', update)
  })
  onUnmounted(() => {
    observer?.disconnect()
    document.removeEventListener('visibilitychange', update)
    reduced.removeEventListener('change', update)
    player.value?.pause()
  })
}
