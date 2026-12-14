const media = '/folio-miaozer/'

export const renovationFilm = {
  src: media + 'miaozer.mp4',
  duration: 267.62,
  width: 1080,
  height: 2246,
}

export type RenovationScene = {
  id: string
  from: number
  name: string
  title: string
  description: string
  poster: string
  cues?: { from: number; text: string }[]
  aliases?: string[]
}

export const renovationScenes: RenovationScene[] = [
  {
    id: 'miaozhuang-film-search',
    from: 0,
    name: 'Search',
    title: 'The query was “designer.”',
    description: 'Keyword search returns a piece of furniture. The recommendations under the same query surface designer profiles. I integrated the retrieval my co-founder built into the app.',
    poster: media + 'm4.jpg',
    aliases: ['miaozer-feature-1'],
  },
  {
    id: 'miaozhuang-film-portfolio',
    from: 15.7,
    name: 'Worker portfolios',
    title: 'See the work before getting in touch',
    description: 'A worker’s profile opens into footage of past renovations. Workers can show what they build, and homeowners can inspect the work before deciding whom to contact.',
    poster: media + 'm16.jpg',
    aliases: ['miaozer-feature-5'],
  },
  {
    id: 'miaozhuang-film-nearby',
    from: 31.1,
    name: 'Local trades',
    title: 'Find a tiler near the job',
    description: 'The homeowner names a neighborhood and asks for a tiler. The app uses the location and trade together to surface nearby workers they can review and contact.',
    poster: media + 'm5.jpg',
    aliases: ['miaozer-feature-2'],
  },
  {
    id: 'miaozhuang-film-advice',
    from: 40.1,
    name: 'Follow-up advice',
    title: 'The agent follows the conversation',
    description: 'The homeowner follows up with one word, “waterproofing.” The agent carries the previous trade search into its reply and explains the materials and steps involved.',
    poster: media + 'm6.jpg',
  },
  {
    id: 'miaozhuang-film-plan',
    from: 56.1,
    name: 'Create the diary',
    title: 'A brief becomes a renovation diary',
    description: 'For a 118 m² apartment with a ¥180,000 budget, the agent uses tool calls to create a site, organize room stages and attach worker and material suggestions.',
    poster: media + 'm9.jpg',
    cues: [
      { from: 59.4, text: 'The brief asks for separate wet and dry zones in both bathrooms.' },
      { from: 64.7, text: 'The app reports writing six plan items to the diary.' },
      { from: 74.5, text: 'The electrical stage suggests an extension reel. The homeowner can review and replace a poor fit.' },
    ],
    aliases: ['miaozhuang-theme-1', 'miaozhuang-theme-2'],
  },
  {
    id: 'miaozhuang-film-progress',
    from: 83.3,
    name: 'Progress and costs',
    title: 'The homeowner marks work complete',
    description: 'The homeowner marks bathroom waterproofing complete. Room progress moves from 0% to 20%. The ledger also lets the homeowner enter and correct costs against specific stages.',
    poster: media + 'm11.jpg',
    cues: [
      { from: 83.3, text: 'The waterproofing stage shows the suggested worker and material before the homeowner confirms the work.' },
      { from: 93.5, text: 'Watch the waterproofing stage turn green as the room progress updates.' },
      { from: 105, text: 'The ledger keeps the cost next to the work it paid for.' },
    ],
    aliases: ['miaozer-feature-3'],
  },
  {
    id: 'miaozhuang-film-extend',
    from: 144.2,
    name: 'Extend the plan',
    title: 'Plan the next two stages',
    description: 'The homeowner tells the agent which stages are finished and asks it to plan the next two. The updated diary links to a suggested flooring product.',
    poster: media + 'flooring-page.webp',
  },
  {
    id: 'miaozhuang-film-records',
    from: 168.7,
    name: 'Site records',
    title: 'Keep the record with the work',
    description: 'A photo and voice note go into one diary stage. The homeowner then publishes and reopens a site video under waterproofing, where the work can be reviewed later.',
    poster: media + 'm13.jpg',
    cues: [
      { from: 168.7, text: 'The diary attaches each site record to a specific stage, so the next person can see what the record documents.' },
      { from: 180, text: 'The contributor adds a photo and records a voice note inside the stage.' },
      { from: 213.8, text: 'The contributor picks the waterproofing stage before publishing the video to the timeline.' },
    ],
    aliases: ['miaozer-feature-4'],
  },
  {
    id: 'miaozhuang-film-manual',
    from: 226.6,
    name: 'Earlier setup',
    title: 'The earlier diary began with a form',
    description: 'The earlier diary asks the homeowner to enter the property details and choose renovation areas. Once the site is created, help finding workers and materials is optional.',
    poster: media + 'manual-poster.webp',
    aliases: ['miaozhuang-theme-3'],
  },
  {
    id: 'miaozhuang-film-material',
    from: 256.1,
    name: 'Search by photo',
    title: 'Trace a paint photo to a product',
    description: 'The homeowner selects a photo of a paint can. The app proposes a product match, shows three sources and links to the marketplace to check the suggestion.',
    poster: media + 'm17.jpg',
    aliases: ['miaozer-feature-6'],
  },
]
