import React, { useEffect, useMemo, useRef } from 'react'
import type { FolderChapter, FolderPhoto, MemoryPhoto } from '@/data/types'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'
import { distributeIntoMasonryColumns } from '@/utils/photoUtils'
import { useMasonryColumnCount } from '@/hooks/useMasonryColumnCount'
import { EditorialContainer } from '@/components/editorial/EditorialGrid'
import { MemoryWallItem } from '@/components/gallery/MemoryWallItem'
import { Maximize2 } from 'lucide-react'

function toMemoryPhoto(p: FolderPhoto, chapter: FolderChapter, idx = 1): MemoryPhoto {
  return {
    id: p.id,
    order: idx,
    filename: p.filename,
    src: p.src,
    thumbnail: p.thumbnail || p.src,
    relativePath: `${p.folderPath}/${p.filename}`,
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
    chapter: chapter.id,
    category: chapter.title,
    caption: null,
    exif: p.date ? { DateTime: p.date } : null,
  }
}

interface FolderChapterSectionProps {
  chapter: FolderChapter
  isLastChapter?: boolean
  nextChapter?: FolderChapter | null
  totalChapters?: number
  totalPhotos?: number
  onPhotoClick?: (photo: MemoryPhoto) => void
}

export const FolderChapterSection: React.FC<FolderChapterSectionProps> = ({
  chapter,
  onPhotoClick,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const featuredFrameRef = useRef<HTMLDivElement>(null)
  const masonryRef = useRef<HTMLDivElement>(null)

  const baseColCount = useMasonryColumnCount(3)

  // Identify featured photo and remaining photos
  const featuredFolderPhoto =
    chapter.photos.find((p) => p.id === chapter.featuredPhotoId) ||
    chapter.photos[0] ||
    null

  const remainingMemoryPhotos = useMemo(() => {
    return chapter.photos
      .filter((p) => p.id !== featuredFolderPhoto?.id)
      .map((p, idx) => toMemoryPhoto(p, chapter, idx + 2))
  }, [chapter, featuredFolderPhoto?.id])

  // Adapt column count cleanly if a folder has only 1 or 2 remaining photos
  const effectiveCols = useMemo(() => {
    if (remainingMemoryPhotos.length === 1) return 1
    if (remainingMemoryPhotos.length === 2) return Math.min(2, baseColCount)
    return baseColCount
  }, [remainingMemoryPhotos.length, baseColCount])

  const masonryColumns = useMemo(() => {
    return distributeIntoMasonryColumns(
      remainingMemoryPhotos,
      effectiveCols,
      (p) => p.aspectRatio || (p.width && p.height ? p.width / p.height : 1.3333)
    )
  }, [remainingMemoryPhotos, effectiveCols])

  // GSAP ScrollTrigger Animations for this folder chapter
  useEffect(() => {
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      // 1. Text Mask Reveal on Chapter Header
      if (headerRef.current) {
        const maskedLines = headerRef.current.querySelectorAll('.mask-inner')
        const fades = headerRef.current.querySelectorAll('.reveal-fade')

        if (maskedLines.length > 0) {
          gsap.from(maskedLines, {
            yPercent: 110,
            duration: 1.1,
            stagger: 0.08,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          })
        }

        if (fades.length > 0) {
          gsap.from(fades, {
            opacity: 0,
            y: 16,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 78%',
              toggleActions: 'play none none none',
            },
          })
        }
      }

      // 2. Blur-to-Focus on Featured Landmark Frame
      if (featuredFrameRef.current) {
        const img = featuredFrameRef.current.querySelector('img')
        if (img) {
          gsap.fromTo(
            img,
            {
              filter: 'blur(12px)',
              scale: 1.05,
              opacity: 0.4,
            },
            {
              filter: 'blur(0px)',
              scale: 1.0,
              opacity: 1,
              duration: 1.4,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: featuredFrameRef.current,
                start: 'top 82%',
                toggleActions: 'play none none none',
              },
            }
          )
        }
      }

      // 3. Masonry Cards Reveal
      if (masonryRef.current) {
        const cards = masonryRef.current.querySelectorAll('.chapter-masonry-card')
        if (cards.length > 0) {
          gsap.from(cards, {
            opacity: 0,
            y: 22,
            stagger: 0.04,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: masonryRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          })
        }
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [chapter.id, remainingMemoryPhotos.length])

  return (
    <article
      ref={sectionRef}
      id={chapter.id}
      className="relative bg-[#000000] text-[#F4F1EA] border-b border-white/[0.10]"
      data-chapter-number={chapter.number}
      data-chapter-title={chapter.title}
    >
      {/* 1. Chapter Intro Header */}
      <header ref={headerRef} className="pt-12 sm:pt-20 pb-6 sm:pb-10 border-b border-white/[0.08]">
        <EditorialContainer>
          <div className="space-y-3 sm:space-y-4 max-w-5xl">
            <div className="reveal-fade flex items-center gap-3">
              <span className="font-mono text-[11px] sm:text-xs tracking-[0.22em] text-[#C5BDAE] uppercase font-bold px-2.5 sm:px-3 py-1 rounded-md border border-[#C5BDAE]/35 bg-[#111317]">
                CHAPTER {chapter.number}
              </span>
              <span className="text-xs font-mono text-[#93969B]">
                {chapter.photoCount} Photos
              </span>
            </div>

            {/* Oversized Masked Chapter Title */}
            <div className="overflow-hidden">
              <h2 className="mask-inner font-editorial text-3xl sm:text-6xl md:text-7xl font-light text-[#F4F1EA] leading-[0.98] sm:leading-[0.95] tracking-[-0.03em]">
                {chapter.title}
              </h2>
            </div>
          </div>
        </EditorialContainer>
      </header>

      {/* 2. Featured Landmark Photograph + Responsive Dribbble Masonry Grid */}
      <section className="py-6 sm:py-16 lg:py-20 bg-[#000000]">
        <EditorialContainer>
          {featuredFolderPhoto && (
            <div ref={featuredFrameRef} className="mb-3 sm:mb-5 lg:mb-6">
              <div
                onClick={() => onPhotoClick && onPhotoClick(toMemoryPhoto(featuredFolderPhoto, chapter, 1))}
                role="button"
                tabIndex={0}
                aria-label={`${chapter.title} featured photograph`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onPhotoClick?.(toMemoryPhoto(featuredFolderPhoto, chapter, 1))
                  }
                }}
                style={{
                  aspectRatio: String(
                    featuredFolderPhoto.aspectRatio ||
                      (featuredFolderPhoto.width && featuredFolderPhoto.height
                        ? featuredFolderPhoto.width / featuredFolderPhoto.height
                        : 16 / 9)
                  ),
                }}
                className="group relative w-full max-h-[58vh] sm:max-h-[78vh] rounded-xl sm:rounded-[14px] overflow-hidden bg-[#111317] ring-1 ring-white/[0.10] hover:ring-white/30 active:scale-[0.99] shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-300 cursor-pointer select-none"
              >
                <img
                  src={encodeURI(featuredFolderPhoto.src)}
                  alt={`${chapter.title} landmark photograph`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                />

                {/* Top-Left Frosted Glass Badge */}
                <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 pointer-events-none">
                  <span className="inline-flex items-center px-2 py-0.5 sm:px-3 sm:py-1 rounded-md bg-white/20 backdrop-blur-md border border-white/25 text-[9px] sm:text-[10px] font-medium tracking-[0.08em] uppercase text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)] shadow-sm">
                    IMAGE - 1
                  </span>
                </div>

                {/* Hover Expand Icon */}
                <div className="absolute bottom-3.5 right-3.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <span className="inline-flex p-2 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Remaining Chapter Photographs in Dribbble Responsive Masonry */}
          {remainingMemoryPhotos.length > 0 && (
            <div
              ref={masonryRef}
              className={`grid gap-2.5 sm:gap-4 lg:gap-5 items-start ${
                effectiveCols === 3
                  ? 'grid-cols-3'
                  : effectiveCols === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
              }`}
            >
              {masonryColumns.map((colItems, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-2.5 sm:gap-4 lg:gap-5 min-w-0">
                  {colItems.map(({ item: memPhoto, index }) => (
                    <div key={memPhoto.id} className="chapter-masonry-card">
                      <MemoryWallItem
                        photo={memPhoto}
                        displayIndex={index + 2}
                        onClick={() => onPhotoClick && onPhotoClick(memPhoto)}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </EditorialContainer>
      </section>
    </article>
  )
}
