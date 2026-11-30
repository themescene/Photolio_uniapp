export const RESUME_PDF = '/folio-documents/Yifang-Wang-Resume-2026-11-19.pdf'
export const ARCHIVE_TITLE = 'Work Collection 2020–2024'
const archivePath = '/folio-archive/'
export const ARCHIVE_PDF = `${archivePath}Work-Collection-2020-2024.pdf`

type ArchiveMedia =
  | { kind: 'pdf' | 'video'; title: string; url: string }
  | { kind: 'gallery'; title: string }

export const archiveMedia = {
  resume: { kind: 'pdf', title: 'Résumé', url: RESUME_PDF },
  feature: { kind: 'pdf', title: 'The Crane Whisperer', url: `${archivePath}Feature-Story.pdf` },
  profile: { kind: 'pdf', title: 'The Technology Futurist at GW', url: `${archivePath}William-E-Halal-Profile.pdf` },
  branding: { kind: 'video', title: 'Branding Film', url: `${archivePath}Branding-Film.mp4` },
  cranes: { kind: 'video', title: 'Guardians of the Last 2,000 Siberian Cranes', url: `${archivePath}Siberian-Cranes.mp4` },
  mexico: { kind: 'pdf', title: 'Mexico Violence Resource Project', url: `${archivePath}Mexico-Violence-Resource-Project.pdf` },
  posters: { kind: 'gallery', title: 'Posters & Graphic Design' },
  strategy: { kind: 'pdf', title: 'Three-Month Strategic Communications Plan', url: `${archivePath}Minis-Forum-Communications-Plan.pdf` },
  products: { kind: 'pdf', title: 'Product List', url: `${archivePath}Product-List.pdf` },
} satisfies Record<string, ArchiveMedia>

export type ArchiveMediaId = keyof typeof archiveMedia

type Hotspot = {
  id: ArchiveMediaId
  label: string
  rect: readonly [left: number, bottom: number, right: number, top: number]
}

// Artwork is fixed at 1023.96 × 720 PDF points. Use the original clickable
// regions, consolidating overlapping image and text annotations for each work.
export const archiveHotspots: Readonly<Partial<Record<number, readonly Hotspot[]>>> = {
  2: [
    { id: 'resume', label: 'Open CV', rect: [64.08, 76.464, 479.93, 407.11] },
    { id: 'resume', label: 'Open résumé', rect: [544.27, 76.464, 960, 407.11] },
  ],
  3: [{ id: 'feature', label: 'Read feature story', rect: [557.71, 32.52, 981.96, 687.36] }],
  4: [{ id: 'profile', label: 'Read William E. Halal profile', rect: [501.43, 0, 1023.96, 625.78] }],
  5: [{ id: 'branding', label: 'Watch branding film', rect: [569.47, 68.544, 1006.2, 571.42] }],
  6: [{ id: 'cranes', label: 'Watch Siberian crane documentary', rect: [45.72, 87.504, 505.39, 632.38] }],
  7: [{ id: 'mexico', label: 'Read Mexico report', rect: [0, 0, 1023.96, 406.75] }],
  8: [{ id: 'posters', label: 'Browse posters and graphic design', rect: [469.13, 0, 1023.96, 720] }],
  9: [{ id: 'strategy', label: 'Read strategic communications plan', rect: [0, 0, 1023.96, 720] }],
  10: [{ id: 'products', label: 'Open product list', rect: [0, 0, 1023.96, 720] }],
}

export function archiveHotspotStyle([left, bottom, right, top]: Hotspot['rect']) {
  const width = 1023.96
  const height = 720
  return {
    left: `${left / width * 100}%`,
    top: `${(height - top) / height * 100}%`,
    width: `${(right - left) / width * 100}%`,
    height: `${(top - bottom) / height * 100}%`,
  }
}

export type ArchivePoster = { title: string; url: string; thumbnail: string }

function posterGroup(title: string, posters: readonly [title: string, file: string][]) {
  return {
    title,
    items: posters.map(([title, file]) => ({
      title,
      url: `${archivePath}posters/${file}.webp`,
      thumbnail: `${archivePath}posters/thumbs/${file}.webp`,
    })),
  }
}

export const archivePosters = [
  posterGroup('Promotional posters', [
    ['Dragon Boat Festival', 'dragon-boat-festival'],
    ['Earth Day', 'earth-day'],
    ['Father’s Day', 'fathers-day'],
    ['LGMUN', 'lgmun'],
    ['Lyra Meteor Shower', 'lyra-meteor-shower'],
    ['May Day', 'may-day'],
    ['Mother’s Day', 'mothers-day'],
    ['Gaokao', 'gaokao'],
    ['Youth Day', 'youth-day'],
  ]),
  posterGroup('NCMUN', [
    ['Certificate sample', 'ncmun-certificate-sample'],
    ['Certificate template', 'ncmun-certificate-template'],
    ['Announcement cover', 'ncmun-announcement-cover'],
    ['Logo', 'ncmun-logo'],
    ['Representative badge', 'ncmun-representative-badge'],
    ['Folded seat plate', 'ncmun-folded-seat-plate'],
    ['Zoom background', 'ncmun-zoom-background'],
  ]),
  posterGroup('NYMUN', [
    ['Nation plate', 'nymun-nation-plate'],
    ['Nation plate variation', 'nymun-nation-plate-2'],
    ['Seat plate', 'nymun-seat-plate'],
    ['Seat plate variation', 'nymun-seat-plate-2'],
  ]),
  posterGroup('Hult Prize at GW', [
    ['Announcement', 'hult-announcement'],
    ['Countdown template', 'hult-countdown'],
    ['Common template', 'hult-common-template'],
    ['Program template', 'hult-program-template'],
    ['Walden', 'hult-walden'],
  ]),
]
