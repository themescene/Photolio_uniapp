import { request } from './request'

export interface HandoffMedia {
  kind: 'image' | 'video'
  image_url?: string
  video_url?: string
  thumbnail_url?: string
  original_filename?: string
  size_bytes?: number
  taken_at?: string
  has_gps?: boolean
  camera_model?: string
  duration?: number
}

export function createUploadHandoff(scope: 'memory' | 'album', limits: { image_limit: number; video_limit: number }) {
  return request<{ id: string; ticket: string }>({ path: '/upload-handoff', method: 'POST', body: { scope, ...limits } })
}

export function readUploadHandoff(id: string) {
  return request<{ finished: boolean; media: HandoffMedia[] }>({ path: `/upload-handoff/${encodeURIComponent(id)}` })
}
