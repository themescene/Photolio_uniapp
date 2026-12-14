import { projectImages, type PortfolioImage } from './media'

export type DualPhoneFrame = {
  url: string
  label: string
  title: string
  width: number
  height: number
}

export type ReelItem = PortfolioImage & {
  id: string
  page?: string
  video?: string
  railFrame?: 'wood' | 'server' | 'dual-phone'
  pair?: DualPhoneFrame[]
  wheelHidden?: boolean
}

export function reelRatio({ treatment, railFrame, width, height }: Pick<ReelItem, 'treatment' | 'railFrame' | 'width' | 'height'>) {
  const sourceRatio = width / height
  if (railFrame === 'wood') return 1 / (.90 / sourceRatio + .10)
  if (railFrame === 'server') return sourceRatio
  if (railFrame === 'dual-phone') return sourceRatio
  if (treatment === 'screen') return 1 / (.856 / sourceRatio + .06)
  if (treatment === 'phone') return 1 / (.97 / sourceRatio + .03)
  return sourceRatio
}

export const projectReels: Record<string, ReelItem[]> = {
  photolio: [
    {
      ...projectImages.photolio,
      id: 'photolio-object',
    },
    {
      id: 'photolio-collection',
      project: 'photolio',
      url: '/folio-photolio/future-p1.jpg',
      title: 'Photolio · A keepsake opens a collection',
      treatment: 'phone',
      width: 652,
      height: 1439,
    },
    {
      id: 'photolio-theme-1',
      page: 'photolio-theme-1',
      project: 'photolio',
      url: '/folio-photolio/tap-poster.webp',
      video: '/folio-photolio/tap-demo.mp4',
      title: 'Photolio · Tap to open a memory',
      treatment: 'phone',
      width: 720,
      height: 1280,
    },
    {
      id: 'photolio-theme-2',
      page: 'photolio-theme-2',
      project: 'photolio',
      url: '/about/users loves and are taking pictures of booklets and posting in social media.jpg',
      title: 'Photolio · A collection in everyday life',
      treatment: 'photo',
      railFrame: 'wood',
      width: 959,
      height: 1706,
    },
    {
      id: 'photolio-theme-2b',
      page: 'photolio-theme-2b',
      project: 'photolio',
      url: '/about/Users are selecting and buying fridge magnets and keychains.jpg',
      title: 'Photolio · Visitors choosing NFC keepsakes',
      treatment: 'photo',
      railFrame: 'wood',
      width: 1706,
      height: 959,
    },
    {
      id: 'photolio-theme-3',
      page: 'photolio-theme-3',
      project: 'photolio',
      url: '/folio-photolio/storage.svg',
      title: 'Photolio · Cloud and local backup',
      treatment: 'screen',
      railFrame: 'server',
      wheelHidden: true,
      width: 1200,
      height: 870,
    },
    {
      id: 'photolio-theme-4',
      page: 'photolio-theme-4',
      project: 'photolio',
      url: '/folio-photolio/p2.jpg',
      title: 'Photolio · Compose and read a memory',
      treatment: 'phone',
      railFrame: 'dual-phone',
      wheelHidden: true,
      width: 1380,
      height: 1510,
      pair: [
        { url: '/folio-photolio/p2.jpg', label: '01 / Compose', title: 'Photolio · Compose a memory', width: 653, height: 1439 },
        { url: '/folio-photolio/p3.jpg', label: '02 / Published', title: 'Photolio · Read the saved memory', width: 767, height: 1662 },
      ],
    },
    {
      id: 'photolio-publishing-1',
      project: 'photolio',
      url: '/folio-photolio/p1.jpg',
      title: 'Photolio · Personal publishing',
      treatment: 'phone',
      width: 652,
      height: 1439,
    },
    {
      id: 'photolio-publishing-2',
      project: 'photolio',
      url: '/folio-photolio/p2.jpg',
      title: 'Photolio · Compose a memory',
      treatment: 'phone',
      width: 653,
      height: 1439,
    },
    {
      id: 'photolio-publishing-3',
      project: 'photolio',
      url: '/folio-photolio/p3.jpg',
      title: 'Photolio · Read the saved memory',
      treatment: 'phone',
      width: 767,
      height: 1662,
    },
  ],
  'xiedao-renaissance': [
    {
      id: 'xiedao-renaissance-theme-1',
      page: 'xiedao-renaissance-theme-1',
      project: 'xiedao-renaissance',
      url: '/folio-xiedao/revision-poster.webp',
      video: '/folio-xiedao/revision.mp4',
      title: 'Xiedao · Research and revision',
      treatment: 'screen',
      width: 1440,
      height: 810,
    },
    {
      id: 'xiedao-renaissance-theme-2',
      page: 'xiedao-renaissance-theme-2',
      project: 'xiedao-renaissance',
      url: '/folio-xiedao/x2.png',
      title: 'Xiedao · Save a writing style',
      treatment: 'screen',
      width: 2174,
      height: 1376,
    },
    {
      id: 'xiedao-renaissance-theme-3',
      page: 'xiedao-renaissance-theme-3',
      project: 'xiedao-renaissance',
      url: '/folio-xiedao/relationships-poster.webp',
      video: '/folio-xiedao/relationships.mp4',
      title: 'Xiedao · See how the story connects',
      treatment: 'screen',
      width: 1440,
      height: 810,
    },
    {
      id: 'xiedao-renaissance-theme-4',
      page: 'xiedao-renaissance-theme-4',
      project: 'xiedao-renaissance',
      url: '/folio-xiedao/plot-structure-poster.webp',
      video: '/folio-xiedao/plot-structure.mp4',
      title: 'Xiedao · Give a draft a working outline',
      treatment: 'screen',
      width: 1440,
      height: 810,
    },
  ],
  brookline: [
    {
      id: 'brookline-workflow',
      page: 'brookline-workflow',
      project: 'brookline',
      url: '/folio-big/meeting-queue.webp',
      video: '/folio-big/workflow-demo.mp4',
      title: 'BIG · A recurring publishing workflow',
      treatment: 'screen',
      width: 868,
      height: 489,
    },
  ],
}
