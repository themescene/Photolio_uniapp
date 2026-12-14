import { request, uploadFile } from './request'

export interface JourneyPhotoRef {
  key: string
  source: string
}

export interface AlbumJourneyResult {
  status: 'ready' | 'chronological' | 'no_dates'
  stops: {
    label: string
    date: string
    place_evidence?: 'gps-boundary' | 'gps-nearby' | 'gps-gazetteer' | 'clues' | 'city' | null
    items: JourneyPhotoRef[]
  }[]
  unassigned: JourneyPhotoRef[]
  vision_used: number
  vision_total: number
}

function journeyPath(albumId: string) {
  return `/share/${encodeURIComponent(albumId)}/album-journey`
}

export function organizeAlbumJourney(albumId: string, options: { note: string; vision: boolean; lang: 'zh' | 'en' }) {
  return request<AlbumJourneyResult>({ path: journeyPath(albumId), method: 'POST', body: options, timeout: 100_000 })
}

export function readAlbumJourney(albumId: string) {
  return request<{ result: AlbumJourneyResult | null }>({ path: journeyPath(albumId), requireAuth: false })
}

export function transcribeJourneyNote(albumId: string, filePath: string) {
  return uploadFile<{ text: string }>({
    path: `${journeyPath(albumId)}/transcribe`, filePath, name: 'audio', timeout: 65_000, noRetry: true,
  })
}
