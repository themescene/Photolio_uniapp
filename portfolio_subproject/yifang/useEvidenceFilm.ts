import { onMounted, onUnmounted, ref } from 'vue'

export function useEvidenceFilm(source: string) {
  const player = ref<HTMLVideoElement | null>(null)
  const started = ref(false)
  const unavailable = ref(false)
  const playing = ref(false)
  let observer: IntersectionObserver | undefined
  let resumeOnReturn = false
  let visible = false
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  function playFrom(time?: number) {
    const video = player.value
    if (!video) return
    const retry = unavailable.value
    unavailable.value = false
    if (!started.value) {
      started.value = true
      video.src = source
    } else if (retry) {
      video.load()
    }
    if (time !== undefined) video.currentTime = time
    void video.play().catch((reason: unknown) => {
      if (!(reason instanceof DOMException && reason.name === 'AbortError')) unavailable.value = true
    })
  }

  function pauseWhenHidden() {
    const video = player.value
    if (document.hidden && video && !video.paused) {
      resumeOnReturn = true
      video.pause()
    } else if (!document.hidden && visible && resumeOnReturn && !reduced.matches) {
      resumeOnReturn = false
      playFrom()
    }
  }

  onMounted(() => {
    const video = player.value
    if (!video) return
    const update = (inView: boolean) => {
      visible = inView
      if (visible && !document.hidden && !reduced.matches && (!started.value || resumeOnReturn)) {
        resumeOnReturn = false
        playFrom()
      } else if (!visible && !video.paused && !document.fullscreenElement && document.pictureInPictureElement !== video) {
        resumeOnReturn = true
        video.pause()
      }
    }
    observer = new IntersectionObserver(([entry]) => update(entry.intersectionRatio >= .25), { threshold: [.25] })
    observer.observe(video)
    document.addEventListener('visibilitychange', pauseWhenHidden)
  })
  onUnmounted(() => {
    observer?.disconnect()
    document.removeEventListener('visibilitychange', pauseWhenHidden)
    player.value?.pause()
  })

  return { player, started, unavailable, playing, playFrom }
}
