export const PHOTO_CATEGORIES = [
  'Group photos',
  'Selfies',
  'College memories',
  'Events',
  'Trips',
  'Celebrations',
  'Candid moments',
  'Individual photographs'
] as const

export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number]

export type PhotoOrientation = 'landscape' | 'portrait' | 'square'

export interface MemoryPhoto {
  id: string
  order: number
  filename: string
  src: string
  thumbnail: string | null
  relativePath: string
  width: number | null
  height: number | null
  orientation: PhotoOrientation | null
  aspectRatio: number | null
  fileSize: number
  fileSizeFormatted: string
  fileFormat: string
  fileHash: string
  isEmpty: boolean
  isDuplicate: boolean
  duplicateOf: string | null
  dateTaken: string | null
  chapter: string | null
  category: PhotoCategory | string | null
  caption: string | null
  exif: Record<string, string> | null
}

export interface Chapter {
  id: string
  number: string
  title: string
  subtitle?: string
  description: string
  quote?: string
  featuredPhotoId?: string
  order: number
}

export interface FolderPhoto {
  id: string
  filename: string
  src: string
  thumbnail?: string
  width: number
  height: number
  aspectRatio: number
  orientation: PhotoOrientation
  fileSize: number
  fileSizeFormatted: string
  date: string | null
  folderPath: string
  chapterId: string
  caption?: string
}

export interface FolderChapter {
  id: string
  slug: string
  number: string
  order: number
  folderPath: string
  folderName: string
  parentFolder: string | null
  title: string
  subtitle: string
  description: string
  quote: string
  dateRange: string
  photoCount: number
  featuredPhotoId: string
  photos: FolderPhoto[]
}
