import memoriesJson from './memories.json'
import chaptersJson from './chapters.json'
import folderManifestJson from './folderManifest.json'
import type { MemoryPhoto, Chapter, FolderChapter } from './types'

export const memories: MemoryPhoto[] = memoriesJson as MemoryPhoto[]
export const chapters: Chapter[] = chaptersJson as Chapter[]
export const folderChapters: FolderChapter[] = folderManifestJson as FolderChapter[]

/**
 * Converts folder photos to standard MemoryPhoto format for universal compatibility with Lightbox and MemoryWall.
 */
export function folderPhotosToMemoryPhotos(chapters: FolderChapter[]): MemoryPhoto[] {
  const all: MemoryPhoto[] = []
  let globalOrder = 1
  for (const ch of chapters) {
    for (const p of ch.photos) {
      all.push({
        id: p.id,
        order: globalOrder++,
        filename: p.filename,
        src: p.src,
        thumbnail: p.thumbnail || p.src,
        relativePath: p.folderPath + '/' + p.filename,
        width: p.width,
        height: p.height,
        orientation: p.orientation,
        aspectRatio: p.aspectRatio,
        fileSize: p.fileSize,
        fileSizeFormatted: p.fileSizeFormatted,
        fileFormat: p.filename.split('.').pop()?.toUpperCase() || 'JPEG',
        fileHash: p.id,
        isEmpty: false,
        isDuplicate: false,
        duplicateOf: null,
        dateTaken: p.date,
        chapter: ch.id,
        category: ch.title,
        caption: `${ch.title} • ${p.filename}`,
        exif: p.date ? { DateTime: p.date } : null,
      })
    }
  }
  return all
}

export const allFolderMemories: MemoryPhoto[] = folderPhotosToMemoryPhotos(folderChapters)

export * from './types'
