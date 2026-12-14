import type { AlbumJourneyResult } from '@/api/albumJourney'

export interface JourneyMedia {
  key: string
  source: string
  url: string
  thumbnail: string
  title: string
  kind: 'image' | 'video'
}

export function journeySource(url: string) {
  const path = url.replace(/^(?:https?:)?\/\/[^/?#]*/i, '').split(/[?#]/, 1)[0]
  try { return decodeURIComponent(path.startsWith('/') ? path : '/' + path) } catch { return '' }
}

export function projectJourney(result: AlbumJourneyResult, media: JourneyMedia[]) {
  const available = new Map(media.map(item => [item.key, item]))
  const bySource = new Map<string, JourneyMedia | null>()
  for (const item of media) {
    if (item.source) bySource.set(item.source, bySource.has(item.source) ? null : item)
  }
  const accountedFor = new Set<string>()
  function resolve(items: AlbumJourneyResult['unassigned']) {
    return items.flatMap(ref => {
      const atPosition = available.get(ref.key)
      const item = atPosition?.source === ref.source ? atPosition : bySource.get(ref.source)
      if (!item || accountedFor.has(item.key)) return []
      accountedFor.add(item.key)
      return [item]
    })
  }

  const stops = result.stops.map(stop => ({ ...stop, items: resolve(stop.items) })).filter(stop => stop.items.length)
  const unassigned = resolve(result.unassigned)
  const added = media.filter(item => !accountedFor.has(item.key))
  return { stops, unassigned: [...unassigned, ...added], hasNewMedia: added.length > 0 }
}
