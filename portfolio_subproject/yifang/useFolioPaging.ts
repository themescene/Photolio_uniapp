import { onMounted, onUnmounted, ref, type Ref } from 'vue'

export function useFolioPaging(root: Ref<HTMLElement | null>) {
  const progress = ref(0)
  const activeLabel = ref('Home')
  const activeProject = ref('')
  const activePage = ref('')
  const presentation = ref<{ page: string; project: string; top: number; bottom: number; headerCover: number }>()
  const stageRuns: { panels: HTMLElement[]; project: string }[] = []
  let suspended = false
  let destination: number | undefined
  let anchor: { panel: HTMLElement; offset: number; atEnd: boolean } | undefined
  let layoutWidth = 0
  let layoutHeight = 0
  let observer: ResizeObserver | undefined
  let nextWheelAt = 0
  let lastScrollTop: number | undefined
  let touch: { id: number; x: number; y: number } | undefined
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const portrait = () => matchMedia('(orientation: portrait)').matches
  const pages = () => Array.from(root.value?.querySelectorAll<HTMLElement>('.folio-page') || []).filter(page => {
    const opening = page.closest('.folio-case__opening')
    return !opening || (portrait() ? page === opening : page !== opening)
  })
  const headerHeight = () => root.value?.querySelector('.folio-bar')?.getBoundingClientRect().height || 0
  const insetOf = (page: HTMLElement) => page.hasAttribute('data-folio-stage') ? 0 : headerHeight()
  function topOf(page: HTMLElement, scroller: HTMLElement) {
    return scroller.scrollTop + page.getBoundingClientRect().top - scroller.getBoundingClientRect().top - insetOf(page)
  }
  function go(scroller: HTMLElement, top: number, instant = false, panel?: HTMLElement) {
    destination = Math.max(0, Math.min(top, scroller.scrollHeight - scroller.clientHeight))
    remember(scroller, destination, panel)
    const immediate = reduced() || instant || Math.abs(destination - scroller.scrollTop) > scroller.clientHeight * 1.4
    scroller.scrollTo({ top: destination, behavior: immediate ? 'auto' : 'smooth' })
    if (immediate) syncScroll()
    else onScroll()
  }
  // The media stays fixed within a run of story pages. Clip it to that run
  // while crossing a cover, details page, or other standalone composition, and
  // match the top-bar background height pixel-for-pixel so full-height media never flashes.
  function updatePresentation(scroller: HTMLElement) {
    const view = scroller.getBoundingClientRect()
    const bar = headerHeight()
    const headerBottom = view.top + bar
    let visible = 0
    let next: typeof presentation.value
    for (const run of stageRuns) {
      const start = run.panels[0].getBoundingClientRect().top
      const end = run.panels[run.panels.length - 1].getBoundingClientRect().bottom
      if (end <= headerBottom + 2) continue
      const rawTop = Math.max(0, start - view.top)
      const bottom = Math.max(0, view.bottom - end)
      const coverFromTop = Math.min(bar, rawTop)
      const coverFromBottom = Math.min(bar, Math.max(0, bar * 2 + 2 - (end - view.top)))
      const headerCover = Math.max(coverFromTop, coverFromBottom)
      const top = Math.max(rawTop, headerCover)
      const height = view.height - top - bottom
      if (height <= visible) continue
      visible = height
      const middle = view.top + top + height / 2
      const page = run.panels.find(panel => panel.id === activePage.value)
        ?? run.panels.find(panel => panel.getBoundingClientRect().bottom >= middle)
      if (page) next = { page: page.id, project: run.project, top, bottom, headerCover }
    }
    const current = presentation.value
    if (next?.page !== current?.page || next?.top !== current?.top || next?.bottom !== current?.bottom || next?.headerCover !== current?.headerCover) {
      presentation.value = next
    }
  }
  function remember(scroller: HTMLElement, position: number, panel = pages().filter(page => topOf(page, scroller) <= position + 2).at(-1)) {
    if (panel) anchor = { panel, offset: Math.max(0, position - topOf(panel, scroller)), atEnd: scroller.scrollHeight - scroller.clientHeight - position < 2 }
  }
  function anchorPosition(scroller: HTMLElement) {
    if (!anchor) return undefined
    const previous = anchor.panel
    const opening = previous.closest<HTMLElement>('.folio-case__opening')
    const panel = portrait() ? opening ?? previous : previous.matches('.folio-case__opening')
      ? previous.querySelector<HTMLElement>('.folio-case__cover') ?? previous : previous
    const offset = panel === previous ? Math.min(anchor.offset, Math.max(0, panel.getBoundingClientRect().height - 1)) : 0
    const end = scroller.scrollHeight - scroller.clientHeight
    const top = anchor.atEnd ? end : Math.max(0, Math.min(end, topOf(panel, scroller) + offset))
    return { top, panel }
  }
  function resize() {
    const scroller = root.value
    if (!scroller) return
    const height = scroller.clientHeight - headerHeight()
    if (height <= 0) return
    const viewportChanged = layoutWidth !== scroller.clientWidth || layoutHeight !== height
    if (viewportChanged) {
      layoutWidth = scroller.clientWidth
      layoutHeight = height
      scroller.style.setProperty('--folio-view', `${height}px`)
    }
    if (anchor && (viewportChanged || destination === undefined)) {
      const target = anchorPosition(scroller)
      if (target && Math.abs(scroller.scrollTop - target.top) >= 2) go(scroller, target.top, true, target.panel)
    }
    onScroll()
  }
  function step(direction: number) {
    const scroller = root.value
    if (!scroller) return
    const position = destination ?? scroller.scrollTop
    const panels = pages()
    const stops = panels.flatMap((page, index) => {
      const start = topOf(page, scroller)
      const inset = insetOf(page)
      const viewport = scroller.clientHeight - inset
      const next = panels[index + 1]
      const bottom = next ? topOf(next, scroller) + insetOf(next) : scroller.scrollHeight
      const end = Math.max(start, bottom - scroller.clientHeight)
      const points = [start]
      const heading = portrait() && page.closest('.folio-case--photolio')
        ? page.querySelector<HTMLElement>('.folio-theme__heading, .folio-details > h3') : null
      const interval = Math.max(viewport * .5, viewport - (heading?.offsetHeight || 0))
      for (let top = start + interval; top < end - interval * .25; top += interval) points.push(top)
      const contentBottom = page.closest('.folio-case--photolio') && !portrait()
        ? Math.max(start, ...Array.from(page.querySelectorAll<HTMLElement>('h2,h3,p,dl,img,video,button,a,summary')).filter(node => node.getClientRects().length).map(node => scroller.scrollTop + node.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top - headerHeight())) : end
      const threshold = portrait() || contentBottom > start + viewport + 2 ? 2 : viewport * .2
      if (end > points[points.length - 1] + threshold) points.push(end)
      return points.map(top => ({ top, page }))
    })
    const next = direction > 0 ? stops.find(stop => stop.top > position + 2) : stops.reverse().find(stop => stop.top < position - 2)
    if (next) go(scroller, next.top, false, next.page)
  }
  function wheel(event: WheelEvent) {
    if (suspended || event.ctrlKey || event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    event.preventDefault()
    const now = performance.now()
    if (now < nextWheelAt) return
    nextWheelAt = now + 300
    step(Math.sign(event.deltaY))
  }
  function touchStart(event: TouchEvent) {
    const point = event.touches[0]
    touch = !suspended && event.touches.length === 1 && !(event.target instanceof Element && event.target.closest('input,select'))
      ? { id: point.identifier, x: point.clientX, y: point.clientY } : undefined
  }
  function keydown(event: KeyboardEvent) {
    if (suspended || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.target instanceof Element && event.target.closest('input,select,textarea,video,[contenteditable]')) return
    if (event.key !== 'PageDown' && event.key !== 'PageUp') return
    event.preventDefault()
    step(event.key === 'PageDown' ? 1 : -1)
  }
  function touchMove(event: TouchEvent) {
    if (!touch || event.touches.length !== 1 || !event.cancelable) return
    const point = event.touches[0]
    if (Math.abs(point.clientY - touch.y) > Math.abs(point.clientX - touch.x)) event.preventDefault()
  }
  function touchEnd(event: TouchEvent) {
    const start = touch
    touch = undefined
    if (!start || suspended || event.type === 'touchcancel') return
    const point = Array.from(event.changedTouches).find(item => item.identifier === start.id)
    if (!point) return
    const dy = start.y - point.clientY
    if (Math.abs(dy) >= 32 && Math.abs(dy) > Math.abs(start.x - point.clientX)) step(Math.sign(dy))
  }
  function syncScroll() {
    const scroller = root.value
    if (!scroller) return
    progress.value = scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight)
    if (destination !== undefined) {
      if (Math.abs(destination - scroller.scrollTop) >= 2) {
        updatePresentation(scroller)
        return
      }
      destination = undefined
      const target = anchorPosition(scroller)
      if (target && Math.abs(scroller.scrollTop - target.top) >= 2) {
        go(scroller, target.top, true, target.panel)
        return
      }
    } else if (lastScrollTop !== scroller.scrollTop && layoutHeight === scroller.clientHeight - headerHeight() && layoutWidth === scroller.clientWidth) {
      remember(scroller, scroller.scrollTop)
    }
    lastScrollTop = scroller.scrollTop
    const panels = pages()
    const atEnd = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop < 2
    const current = atEnd ? panels.at(-1) : panels.filter(page => topOf(page, scroller) <= scroller.scrollTop + Math.min(96, (scroller.clientHeight - headerHeight()) * .12)).at(-1)
    activeLabel.value = current?.dataset.label || 'Home'
    activeProject.value = current?.closest<HTMLElement>('.folio-case')?.id || ''
    activePage.value = current?.id || ''
    updatePresentation(scroller)
  }
  function onScroll() {
    syncScroll()
  }
  function jump(id: string, updateAddress = true, smooth = updateAddress) {
    const scroller = root.value
    const target = scroller?.querySelector<HTMLElement>('#' + CSS.escape(id))
      ?? panelsWithAlias().find(page => page.dataset.folioAliases?.split(' ').includes(id))
    if (!scroller || !target) return
    const panel = pages().find(page => page === target || target.contains(page))
    if (!panel) return
    if (updateAddress) {
      const url = new URL(location.href)
      const [path] = url.hash.split('?')
      url.hash = id === 'top' ? path : path + '?work=' + encodeURIComponent(id)
      history.replaceState(history.state, '', url)
    }
    if (updateAddress) target.focus({ preventScroll: true })
    go(scroller, topOf(panel, scroller), !smooth, panel)
  }
  function followChapter(id: string, fromPlayback: boolean) {
    if (suspended || (fromPlayback && destination !== undefined)) return
    jump(id, false, fromPlayback)
  }
  function panelsWithAlias() {
    return Array.from(root.value?.querySelectorAll<HTMLElement>('[data-folio-aliases]') ?? [])
  }
  function pause(value: boolean) {
    suspended = value
    touch = undefined
    destination = undefined
  }
  let scroller: HTMLElement | null
  onMounted(() => {
    scroller = root.value
    let run: (typeof stageRuns)[number] | undefined
    for (const panel of pages()) {
      const project = panel.closest<HTMLElement>('.folio-case')?.id
      if (!panel.hasAttribute('data-folio-stage') || !project) {
        run = undefined
        continue
      }
      if (!run || run.project !== project) {
        run = { panels: [], project }
        stageRuns.push(run)
      }
      run.panels.push(panel)
    }
    scroller?.addEventListener('wheel', wheel, { passive: false })
    scroller?.addEventListener('touchstart', touchStart, { passive: true })
    scroller?.addEventListener('touchmove', touchMove, { passive: false })
    scroller?.addEventListener('touchend', touchEnd, { passive: true })
    scroller?.addEventListener('touchcancel', touchEnd)
    scroller?.addEventListener('keydown', keydown)
    if (scroller && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(resize)
      observer.observe(scroller)
      const header = scroller.querySelector('.folio-bar')
      if (header) observer.observe(header)
      scroller.querySelectorAll('.folio-page').forEach(page => observer?.observe(page))
    }
    window.addEventListener('resize', resize)
    resize()
    onScroll()
    const requested = new URLSearchParams(location.hash.split('?')[1]).get('work')
    if (requested) requestAnimationFrame(() => jump(requested, false))
  })
  onUnmounted(() => {
    scroller?.removeEventListener('wheel', wheel)
    scroller?.removeEventListener('touchstart', touchStart)
    scroller?.removeEventListener('touchmove', touchMove)
    scroller?.removeEventListener('touchend', touchEnd)
    scroller?.removeEventListener('touchcancel', touchEnd)
    scroller?.removeEventListener('keydown', keydown)
    observer?.disconnect()
    window.removeEventListener('resize', resize)
  })
  return { progress, activeLabel, activeProject, activePage, presentation, jump, followChapter, onScroll, pause }
}
