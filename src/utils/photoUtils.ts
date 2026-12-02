import type { MemoryPhoto, PhotoOrientation, PhotoCategory, Chapter } from '@/data/types'

export type PhotoSortOption =
  | 'order-asc'
  | 'id-asc'
  | 'filename-asc'
  | 'filename-desc'
  | 'size-desc'
  | 'size-asc'
  | 'res-desc'
  | 'res-asc'
  | 'date-desc'
  | 'date-asc'
  | 'category-asc'

export interface PhotoFilterOptions {
  status?: 'all' | 'valid' | 'duplicates' | 'empty' | 'exif'
  category?: PhotoCategory | 'uncategorized' | 'all'
  chapter?: string | 'unassigned' | 'all'
  orientation?: PhotoOrientation | 'all'
  format?: string | 'all'
  searchTerm?: string
}

const LOCAL_STORAGE_KEY = 'the_rewind_photo_overrides_v1'

/**
 * Extract parsed date from photo metadata (dateTaken, EXIF, or original filename).
 */
export function extractDateFromPhoto(photo: MemoryPhoto): {
  date: Date | null
  formatted: string
  timestamp: number
} {
  if (photo.dateTaken) {
    const d = new Date(photo.dateTaken)
    if (!isNaN(d.getTime())) {
      return {
        date: d,
        formatted: d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
        timestamp: d.getTime(),
      }
    }
  }

  if (photo.exif?.DateTimeOriginal || photo.exif?.DateTime) {
    const raw = photo.exif.DateTimeOriginal || photo.exif.DateTime || ''
    // EXIF format usually "YYYY:MM:DD HH:MM:SS"
    const parts = raw.split(' ')[0].split(':')
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10)
      const month = parseInt(parts[1], 10) - 1
      const day = parseInt(parts[2], 10)
      const d = new Date(year, month, day)
      if (!isNaN(d.getTime())) {
        return {
          date: d,
          formatted: d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
          timestamp: d.getTime(),
        }
      }
    }
  }

  // Attempt pattern match from filename: IMG-YYYYMMDD or IMG_YYYYMMDD or YYYYMMDD
  const match = photo.filename.match(/(?:IMG[-_]|VID[-_]|)(\d{4})(\d{2})(\d{2})/)
  if (match) {
    const year = parseInt(match[1], 10)
    const month = parseInt(match[2], 10) - 1
    const day = parseInt(match[3], 10)
    if (year >= 2000 && year <= 2030 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const d = new Date(year, month, day)
      if (!isNaN(d.getTime())) {
        return {
          date: d,
          formatted: d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
          timestamp: d.getTime(),
        }
      }
    }
  }

  return { date: null, formatted: 'Undated Frame', timestamp: 0 }
}

/**
 * Detect image orientation from width and height dimensions.
 */
export function detectOrientation(
  width: number | null,
  height: number | null
): PhotoOrientation | null {
  if (!width || !height) return null
  const ratio = width / height
  if (ratio > 1.05) return 'landscape'
  if (ratio < 0.95) return 'portrait'
  return 'square'
}

/**
 * Format bytes into human-readable strings (KB, MB, GB).
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

/**
 * Filter memories list by search, status, category, chapter, orientation, format.
 */
export function filterPhotos(
  photos: MemoryPhoto[],
  options: PhotoFilterOptions
): MemoryPhoto[] {
  return photos.filter((photo) => {
    // Status filter
    if (options.status === 'valid' && photo.isEmpty) return false
    if (options.status === 'duplicates' && !photo.isDuplicate) return false
    if (options.status === 'empty' && !photo.isEmpty) return false
    if (options.status === 'exif' && !photo.exif) return false

    // Format filter
    if (options.format && options.format !== 'all') {
      if ((photo.fileFormat || '').toUpperCase() !== options.format.toUpperCase()) {
        return false
      }
    }

    // Category filter
    if (options.category && options.category !== 'all') {
      if (options.category === 'uncategorized') {
        if (photo.category !== null && photo.category !== '') return false
      } else if (photo.category !== options.category) {
        return false
      }
    }

    // Chapter filter
    if (options.chapter && options.chapter !== 'all') {
      if (options.chapter === 'unassigned') {
        if (photo.chapter !== null && photo.chapter !== '' && photo.chapter !== 'unassigned') {
          return false
        }
      } else if (photo.chapter !== options.chapter) {
        return false
      }
    }

    // Orientation filter
    if (options.orientation && options.orientation !== 'all') {
      if (photo.orientation !== options.orientation) return false
    }

    // Search query
    if (options.searchTerm && options.searchTerm.trim() !== '') {
      const q = options.searchTerm.toLowerCase()
      const matchName = photo.filename.toLowerCase().includes(q)
      const matchId = photo.id.toLowerCase().includes(q)
      const matchFormat = (photo.fileFormat || '').toLowerCase().includes(q)
      const matchCategory = photo.category ? photo.category.toLowerCase().includes(q) : false
      const matchCaption = photo.caption ? photo.caption.toLowerCase().includes(q) : false
      const matchExif = photo.exif
        ? Object.values(photo.exif).some((val) => val.toLowerCase().includes(q))
        : false
      return matchName || matchId || matchFormat || matchCategory || matchCaption || matchExif
    }

    return true
  })
}

/**
 * Sort photos by chosen criteria.
 */
export function sortPhotos(
  photos: MemoryPhoto[],
  sortBy: PhotoSortOption
): MemoryPhoto[] {
  const list = [...photos]
  switch (sortBy) {
    case 'order-asc':
      return list.sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999))
    case 'id-asc':
      return list.sort((a, b) => a.id.localeCompare(b.id))
    case 'filename-asc':
      return list.sort((a, b) => a.filename.localeCompare(b.filename, undefined, { numeric: true, sensitivity: 'base' }))
    case 'filename-desc':
      return list.sort((a, b) => b.filename.localeCompare(a.filename, undefined, { numeric: true, sensitivity: 'base' }))
    case 'size-desc':
      return list.sort((a, b) => b.fileSize - a.fileSize)
    case 'size-asc':
      return list.sort((a, b) => a.fileSize - b.fileSize)
    case 'res-desc':
      return list.sort((a, b) => {
        const resA = (a.width || 0) * (a.height || 0)
        const resB = (b.width || 0) * (b.height || 0)
        return resB - resA
      })
    case 'res-asc':
      return list.sort((a, b) => {
        const resA = (a.width || 0) * (a.height || 0)
        const resB = (b.width || 0) * (b.height || 0)
        return resA - resB
      })
    case 'date-desc':
      return list.sort((a, b) => {
        const timeA = extractDateFromPhoto(a).timestamp
        const timeB = extractDateFromPhoto(b).timestamp
        if (timeA !== timeB) return timeB - timeA
        return (a.order ?? 9999) - (b.order ?? 9999)
      })
    case 'date-asc':
      return list.sort((a, b) => {
        const timeA = extractDateFromPhoto(a).timestamp
        const timeB = extractDateFromPhoto(b).timestamp
        if (timeA !== timeB) return timeA - timeB
        return (a.order ?? 9999) - (b.order ?? 9999)
      })
    case 'category-asc':
      return list.sort((a, b) => {
        const catA = a.category || 'zzz'
        const catB = b.category || 'zzz'
        return catA.localeCompare(catB)
      })
    default:
      return list
  }
}

/**
 * Group photos by category.
 */
export function groupPhotosByCategory(
  photos: MemoryPhoto[]
): Record<string, MemoryPhoto[]> {
  const groups: Record<string, MemoryPhoto[]> = {}
  for (const photo of photos) {
    const key = photo.category || 'Uncategorized'
    if (!groups[key]) groups[key] = []
    groups[key].push(photo)
  }
  return groups
}

/**
 * Group photos by chapter ID.
 */
export function groupPhotosByChapter(
  photos: MemoryPhoto[],
  chaptersList: Chapter[]
): Record<string, MemoryPhoto[]> {
  const groups: Record<string, MemoryPhoto[]> = {}
  for (const ch of chaptersList) {
    groups[ch.id] = []
  }
  if (!groups['unassigned']) groups['unassigned'] = []

  for (const photo of photos) {
    const key = photo.chapter || 'unassigned'
    if (!groups[key]) groups[key] = []
    groups[key].push(photo)
  }
  return groups
}

/**
 * Map duplicate files grouped by identical SHA-256 hash.
 */
export function getPhotoDuplicates(
  photos: MemoryPhoto[]
): Map<string, MemoryPhoto[]> {
  const map = new Map<string, MemoryPhoto[]>()
  for (const photo of photos) {
    if (!map.has(photo.fileHash)) {
      map.set(photo.fileHash, [])
    }
    map.get(photo.fileHash)!.push(photo)
  }
  // Return only hashes with more than 1 photo
  const dupMap = new Map<string, MemoryPhoto[]>()
  for (const [hash, list] of map.entries()) {
    if (list.length > 1) {
      dupMap.set(hash, list)
    }
  }
  return dupMap
}

/**
 * Compute counts per category.
 */
export function getCategoryCounts(
  photos: MemoryPhoto[]
): Record<string, number> {
  const counts: Record<string, number> = { Uncategorized: 0 }
  for (const p of photos) {
    const key = p.category || 'Uncategorized'
    counts[key] = (counts[key] || 0) + 1
  }
  return counts
}

/**
 * Load manual category/chapter/order overrides from localStorage.
 */
export function loadLocalOverrides(): Record<string, Partial<MemoryPhoto>> {
  if (typeof window === 'undefined') return {}
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY)
    return data ? JSON.parse(data) : {}
  } catch (e) {
    console.error('Error loading overrides from localStorage', e)
    return {}
  }
}

/**
 * Save manual category/chapter/order overrides to localStorage.
 */
export function saveLocalOverrides(
  overrides: Record<string, Partial<MemoryPhoto>>
): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(overrides))
  } catch (e) {
    console.error('Error saving overrides to localStorage', e)
  }
}

/**
 * Trigger browser download of updated memories.json.
 */
export function downloadManifestJson(photos: MemoryPhoto[]): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(photos, null, 2))
  const downloadAnchor = document.createElement('a')
  downloadAnchor.setAttribute('href', dataStr)
  downloadAnchor.setAttribute('download', 'memories.json')
  document.body.appendChild(downloadAnchor)
  downloadAnchor.click()
  downloadAnchor.remove()
}

export interface MasonryColumnItem<T> {
  item: T
  index: number
}

/**
 * Distributes items across N columns by placing each next item into the shortest column
 * based on estimated normalized height (1 / aspectRatio).
 */
export function distributeIntoMasonryColumns<T>(
  items: T[],
  columnCount: number,
  getAspectRatio: (item: T) => number
): Array<Array<MasonryColumnItem<T>>> {
  const safeCount = Math.max(1, columnCount)
  const columns: Array<Array<MasonryColumnItem<T>>> = Array.from({ length: safeCount }, () => [])
  const heights = new Array<number>(safeCount).fill(0)

  items.forEach((item, index) => {
    let shortestIdx = 0
    for (let c = 1; c < safeCount; c++) {
      if (heights[c] < heights[shortestIdx]) {
        shortestIdx = c
      }
    }
    const ratio = Math.max(0.4, Math.min(2.5, getAspectRatio(item) || 1.3333))
    columns[shortestIdx].push({ item, index })
    heights[shortestIdx] += 1 / ratio
  })

  return columns
}
