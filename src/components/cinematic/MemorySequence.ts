import type { MemoryPhoto } from '@/data/types'

export type ZDepthTier = 'hero' | 'midground' | 'background' | 'deep'

export interface CinematicSlotConfig {
  id: string
  xPercent: number // Offset from stage center in % (-50 to 50)
  yPercent: number // Offset from stage center in % (-50 to 50)
  rotationDeg: number // -12 to +12
  scale: number // 0.55 to 0.88
  blurPx: number // 4 to 12
  opacity: number // 0.25 to 0.65
  tier: ZDepthTier
  drift: {
    deltaX: number
    deltaY: number
    deltaRot: number
    duration: number
  }
}

export interface CinematicMemoryStage {
  id: string
  stageIndex: number
  heroPhoto: MemoryPhoto
  surroundingPhotos: Array<{
    photo: MemoryPhoto
    slot: CinematicSlotConfig
  }>
  momentTitle: string
  yearChapter: string
  entryDirection: 'bottom-right' | 'left' | 'depth' | 'top-right' | 'bottom-left'
  hasFilmBurn: boolean
  durationSeconds: number
}

// Preset slots for desktop (8 slots surrounding the central hero)
export const DESKTOP_SLOTS: CinematicSlotConfig[] = [
  {
    id: 'left-mid',
    xPercent: -37,
    yPercent: -6,
    rotationDeg: -7.5,
    scale: 0.76,
    blurPx: 5,
    opacity: 0.52,
    tier: 'midground',
    drift: { deltaX: 28, deltaY: -22, deltaRot: 3.0, duration: 4.8 },
  },
  {
    id: 'left-top',
    xPercent: -27,
    yPercent: -34,
    rotationDeg: 8.0,
    scale: 0.65,
    blurPx: 8,
    opacity: 0.38,
    tier: 'background',
    drift: { deltaX: -22, deltaY: 24, deltaRot: -2.5, duration: 5.8 },
  },
  {
    id: 'left-bottom',
    xPercent: -31,
    yPercent: 26,
    rotationDeg: -5.0,
    scale: 0.70,
    blurPx: 6,
    opacity: 0.44,
    tier: 'midground',
    drift: { deltaX: 24, deltaY: 18, deltaRot: 3.2, duration: 5.2 },
  },
  {
    id: 'right-mid',
    xPercent: 37,
    yPercent: 8,
    rotationDeg: 9.0,
    scale: 0.78,
    blurPx: 5,
    opacity: 0.55,
    tier: 'midground',
    drift: { deltaX: -30, deltaY: 22, deltaRot: -3.0, duration: 5.0 },
  },
  {
    id: 'right-top',
    xPercent: 29,
    yPercent: -31,
    rotationDeg: -7.0,
    scale: 0.66,
    blurPx: 8,
    opacity: 0.36,
    tier: 'background',
    drift: { deltaX: 24, deltaY: -26, deltaRot: 2.6, duration: 6.2 },
  },
  {
    id: 'right-bottom',
    xPercent: 27,
    yPercent: 33,
    rotationDeg: 5.5,
    scale: 0.69,
    blurPx: 6,
    opacity: 0.42,
    tier: 'midground',
    drift: { deltaX: -24, deltaY: -20, deltaRot: -3.0, duration: 5.5 },
  },
  {
    id: 'top-behind',
    xPercent: 2,
    yPercent: -39,
    rotationDeg: -2.5,
    scale: 0.58,
    blurPx: 10,
    opacity: 0.28,
    tier: 'deep',
    drift: { deltaX: 18, deltaY: 20, deltaRot: 2.2, duration: 7.0 },
  },
  {
    id: 'bottom-behind',
    xPercent: -4,
    yPercent: 41,
    rotationDeg: 3.5,
    scale: 0.60,
    blurPx: 9,
    opacity: 0.30,
    tier: 'deep',
    drift: { deltaX: -20, deltaY: -18, deltaRot: -2.2, duration: 6.6 },
  },
]

// Preset slots for tablet (5 surrounding slots)
export const TABLET_SLOTS: CinematicSlotConfig[] = [
  {
    id: 't-left',
    xPercent: -38,
    yPercent: -8,
    rotationDeg: -6.0,
    scale: 0.68,
    blurPx: 6,
    opacity: 0.46,
    tier: 'midground',
    drift: { deltaX: 22, deltaY: -16, deltaRot: 2.5, duration: 5.0 },
  },
  {
    id: 't-right',
    xPercent: 38,
    yPercent: 6,
    rotationDeg: 7.0,
    scale: 0.70,
    blurPx: 6,
    opacity: 0.48,
    tier: 'midground',
    drift: { deltaX: -22, deltaY: 16, deltaRot: -2.5, duration: 5.4 },
  },
  {
    id: 't-top-left',
    xPercent: -24,
    yPercent: -33,
    rotationDeg: 5.5,
    scale: 0.58,
    blurPx: 8,
    opacity: 0.34,
    tier: 'background',
    drift: { deltaX: -16, deltaY: 18, deltaRot: -2.0, duration: 6.0 },
  },
  {
    id: 't-top-right',
    xPercent: 24,
    yPercent: -33,
    rotationDeg: -5.0,
    scale: 0.58,
    blurPx: 8,
    opacity: 0.34,
    tier: 'background',
    drift: { deltaX: 16, deltaY: -18, deltaRot: 2.0, duration: 6.4 },
  },
  {
    id: 't-bottom',
    xPercent: 0,
    yPercent: 36,
    rotationDeg: 3.0,
    scale: 0.56,
    blurPx: 9,
    opacity: 0.30,
    tier: 'deep',
    drift: { deltaX: -16, deltaY: -14, deltaRot: -1.6, duration: 6.8 },
  },
]

// Preset slots for mobile (3 surrounding slots, placed to prevent overflow)
export const MOBILE_SLOTS: CinematicSlotConfig[] = [
  {
    id: 'm-top-left',
    xPercent: -28,
    yPercent: -28,
    rotationDeg: -4.5,
    scale: 0.52,
    blurPx: 5,
    opacity: 0.38,
    tier: 'midground',
    drift: { deltaX: 14, deltaY: 10, deltaRot: 2.0, duration: 4.8 },
  },
  {
    id: 'm-top-right',
    xPercent: 28,
    yPercent: -28,
    rotationDeg: 4.5,
    scale: 0.52,
    blurPx: 5,
    opacity: 0.38,
    tier: 'midground',
    drift: { deltaX: -14, deltaY: 10, deltaRot: -2.0, duration: 5.2 },
  },
  {
    id: 'm-bottom',
    xPercent: 0,
    yPercent: 29,
    rotationDeg: -2.0,
    scale: 0.48,
    blurPx: 7,
    opacity: 0.32,
    tier: 'background',
    drift: { deltaX: 10, deltaY: -10, deltaRot: 1.5, duration: 5.6 },
  },
]

/**
 * Curates a configurable sequence of memory stages adapting to the provided photo collection.
 */
export function buildAdaptiveMemorySequence(
  allPhotos: MemoryPhoto[],
  options: {
    viewport?: 'desktop' | 'tablet' | 'mobile'
    stageDuration?: number
  } = {}
): CinematicMemoryStage[] {
  const { viewport = 'desktop', stageDuration = 2.8 } = options

  // Filter out 0-byte or corrupted files
  const validPhotos = allPhotos.filter((p) => !p.isEmpty && (p.width ?? 0) > 0)

  if (validPhotos.length === 0) {
    return []
  }

  // Active slots according to viewport
  const baseSlots =
    viewport === 'mobile'
      ? MOBILE_SLOTS
      : viewport === 'tablet'
      ? TABLET_SLOTS
      : DESKTOP_SLOTS

  // Preferred landmark photos if available (supports both updated timeline and original names)
  const preferredHeroFilenames = [
    'IMG-20240420-WA0035.jpg', // Annual Day / Genesis
    'IMG-20261001-WA0024.jpg', // Food Fest / The Chaos
    '2.jpg', // Valparai Hilltop Ridge Expedition (6560x3696)
    'IMG_20260615_154605.jpg', // Fallback Valparai Hilltop Ridge
    '1.jpg', // Valparai / Annual Day Lead Frame
    '7.jpg', // Valparai Western Ghats Journey
    'IMG_20260616_130631.jpg', // Fallback Western Ghats Journey
    'IMG_20261030_193744_892.jpg', // Industrial Expedition / Brotherhood
    'SAVE_20260907_210537.jpg', // Department Milestone Assembly
  ]

  const heroPool: MemoryPhoto[] = []

  // 1. First add matching preferred landmark photos
  for (const fn of preferredHeroFilenames) {
    const found = validPhotos.find((p) => p.filename === fn)
    if (found && !heroPool.some((h) => h.id === found.id)) {
      heroPool.push(found)
    }
  }

  // 2. If fewer than 5 heroes found, supplement from different chapters or high-res photos
  if (heroPool.length < 5) {
    const remaining = validPhotos.filter((p) => !heroPool.some((h) => h.id === p.id))
    for (const p of remaining) {
      if (heroPool.length >= 6) break
      // Prefer landscape or well-proportioned photos for hero center
      if (p.orientation === 'landscape' || (p.fileSize ?? 0) > 200000) {
        heroPool.push(p)
      }
    }
  }

  // Fallback: at least 3 heroes if collection is very small
  if (heroPool.length === 0 && validPhotos.length > 0) {
    heroPool.push(...validPhotos.slice(0, Math.min(5, validPhotos.length)))
  }

  // Stage titles and chapters
  const stageNarratives = [
    { title: 'The Genesis', chapter: 'Chapter 01 • The Beginning', dir: 'left' as const, burn: false },
    { title: 'The Unfiltered Days', chapter: 'Chapter 02 • The Chaos', dir: 'bottom-right' as const, burn: false },
    { title: 'Western Ghats Summit', chapter: 'Chapter 03 • The Adventures', dir: 'depth' as const, burn: true },
    { title: 'The Open Horizon', chapter: 'Chapter 03 • Mountain Roads', dir: 'top-right' as const, burn: false },
    { title: 'Brothers in Time', chapter: 'Chapter 04 • The Journey', dir: 'bottom-left' as const, burn: true },
    { title: 'The Final Reel', chapter: 'Epilogue • Everlasting Bonds', dir: 'depth' as const, burn: false },
  ]

  // Construct stages
  return heroPool.map((hero, index) => {
    const narrative = stageNarratives[index % stageNarratives.length]

    // Select surrounding photos that are distinct from current hero
    const otherPhotos = validPhotos.filter((p) => p.id !== hero.id)

    const surrounding = baseSlots.map((slot, sIdx) => {
      // Rotate surrounding photos per stage so surrounding cloud constantly evolves
      const photoIndex = (index * 3 + sIdx) % otherPhotos.length
      const photo = otherPhotos[photoIndex] || validPhotos[(sIdx + 1) % validPhotos.length]

      return {
        photo,
        slot,
      }
    })

    return {
      id: `stage-${index}-${hero.id}`,
      stageIndex: index,
      heroPhoto: hero,
      surroundingPhotos: surrounding,
      momentTitle: narrative.title,
      yearChapter: narrative.chapter,
      entryDirection: narrative.dir,
      hasFilmBurn: narrative.burn,
      durationSeconds: stageDuration,
    }
  })
}
