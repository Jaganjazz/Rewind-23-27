import React, { useEffect, useMemo, useRef } from 'react'
import type { FolderChapter, FolderPhoto, MemoryPhoto } from '@/data/types'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'
import { distributeIntoMasonryColumns } from '@/utils/photoUtils'
import { useMasonryColumnCount } from '@/hooks/useMasonryColumnCount'
import { EditorialContainer } from '@/components/editorial/EditorialGrid'
import { MemoryWallItem } from '@/components/gallery/MemoryWallItem'
import { Film, Calendar, Folder, MoveRight, Sparkles, Maximize2 } from 'lucide-react'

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
    caption: chapter.title,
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
  isLastChapter = false,
  nextChapter = null,
  totalChapters = 19,
  totalPhotos = 191,
  onPhotoClick,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const featuredFrameRef = useRef<HTMLDivElement>(null)
  const masonryRef = useRef<HTMLDivElement>(null)
  const transitionRef = useRef<HTMLDivElement>(null)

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

      // 4. Exit Transition Card Reveal
      if (transitionRef.current && !isLastChapter) {
        const card = transitionRef.current.querySelector('.transition-card')
        if (card) {
          gsap.fromTo(
            card,
            { scale: 0.97, opacity: 0.6 },
            {
              scale: 1,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: transitionRef.current,
                start: 'top 85%',
                end: 'center center',
                scrub: 0.5,
              },
            }
          )
        }
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [chapter.id, remainingMemoryPhotos.length, isLastChapter])

  return (
    <article
      ref={sectionRef}
      id={chapter.id}
      className="relative bg-[#000000] text-[#F4F1EA] border-b border-white/[0.10]"
      data-chapter-number={chapter.number}
      data-chapter-title={chapter.title}
    >
      {/* 1. Chapter Intro Header with Metadata & Text Masking */}
      <header ref={headerRef} className="pt-20 sm:pt-28 pb-12 sm:pb-16 border-b border-white/[0.08]">
        <EditorialContainer>
          <div className="space-y-5 max-w-5xl">
            {/* Folder & Chapter Badges */}
            <div className="reveal-fade flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs tracking-[0.22em] text-[#C5BDAE] uppercase font-bold px-3 py-1 rounded-md border border-[#C5BDAE]/35 bg-[#111317]">
                CHAPTER {chapter.number}
              </span>

              {chapter.parentFolder && (
                <span className="text-[11px] tracking-wider text-[#C5BDAE]/85 px-2.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10">
                  {chapter.parentFolder}
                </span>
              )}

              <span className="flex items-center gap-1.5 text-xs text-[#93969B]">
                <Folder className="w-3.5 h-3.5 text-[#C5BDAE]" />
                <span className="truncate max-w-[240px] sm:max-w-none">{chapter.folderPath.trim()}</span>
              </span>

              <span className="hidden sm:inline w-1 h-1 rounded-full bg-white/20" />

              <span className="flex items-center gap-1.5 text-xs text-[#93969B]">
                <Calendar className="w-3.5 h-3.5 text-[#C5BDAE]" />
                <span>{chapter.dateRange}</span>
              </span>
            </div>

            {/* Oversized Masked Chapter Title */}
            <div className="overflow-hidden">
              <h2 className="mask-inner font-editorial text-5xl sm:text-7xl md:text-8xl font-light text-[#F4F1EA] leading-[0.9] tracking-[-0.03em]">
                {chapter.title}
              </h2>
            </div>

            {/* Subtitle & Narrative */}
            <div className="reveal-fade grid grid-cols-1 md:grid-cols-12 gap-8 pt-2 items-baseline">
              <div className="md:col-span-4">
                <span className="block font-sans text-xs tracking-[0.2em] uppercase text-[#C5BDAE] font-medium mb-2">
                  {chapter.subtitle}
                </span>
                {chapter.quote && (
                  <p className="font-editorial italic text-xl sm:text-2xl text-[#F4F1EA]/90 font-light leading-snug">
                    "{chapter.quote}"
                  </p>
                )}
              </div>

              <div className="md:col-span-8">
                <p className="font-sans text-base sm:text-lg text-[#93969B] leading-relaxed font-light">
                  {chapter.description}
                </p>
                <div className="mt-4 flex items-center gap-4 text-xs text-[#C5BDAE]">
                  <span className="flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-[#C5BDAE]" />
                    {chapter.photoCount} Photographs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </EditorialContainer>
      </header>

      {/* 2. Featured Landmark Photograph + 3-Column Dribbble Masonry Grid */}
      <section className="py-12 sm:py-20 bg-[#000000]">
        <EditorialContainer>
          {featuredFolderPhoto && (
            <div ref={featuredFrameRef} className="mb-5 lg:mb-6">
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
                className="group relative w-full max-h-[78vh] rounded-[14px] overflow-hidden bg-[#111317] ring-1 ring-white/[0.10] hover:ring-white/30 shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-300 cursor-pointer select-none"
              >
                <img
                  src={encodeURI(featuredFolderPhoto.src)}
                  alt={`${chapter.title} landmark photograph`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                />

                {/* Top-Left Frosted Glass Badge */}
                <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none">
                  <span className="inline-flex items-center px-3 py-1 rounded-md bg-white/20 backdrop-blur-md border border-white/25 text-[10px] font-medium tracking-[0.08em] uppercase text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)] shadow-sm">
                    IMAGE - 1
                  </span>
                </div>

                {/* Hover Caption & Expand */}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-end justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-[#F4F1EA]">{chapter.title}</p>
                    <p className="text-xs text-[#C5BDAE]">
                      {featuredFolderPhoto.width} × {featuredFolderPhoto.height} px • {featuredFolderPhoto.date || chapter.dateRange}
                    </p>
                  </div>
                  <span className="p-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Remaining Chapter Photographs in Dribbble 3-Column Masonry */}
          {remainingMemoryPhotos.length > 0 && (
            <div
              ref={masonryRef}
              className={`grid gap-4 lg:gap-5 items-start ${
                effectiveCols === 3
                  ? 'grid-cols-3'
                  : effectiveCols === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
              }`}
            >
              {masonryColumns.map((colItems, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-4 lg:gap-5 min-w-0">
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

      {/* 3. Chapter Exit Transition Card */}
      {!isLastChapter && nextChapter && (
        <div ref={transitionRef} className="py-16 sm:py-24 text-center bg-[#08090B] relative overflow-hidden">
          <EditorialContainer>
            <div className="transition-card max-w-lg mx-auto space-y-4 p-8 rounded-2xl border border-white/[0.08] bg-[#111317]/60 backdrop-blur-md shadow-2xl">
              <span className="text-[10px] font-mono tracking-[0.28em] text-[#C5BDAE] uppercase font-semibold flex items-center justify-center gap-2">
                <span>CHAPTER {chapter.number} CONCLUDED</span>
                <MoveRight className="w-3.5 h-3.5 text-[#C5BDAE]" />
              </span>
              <div className="w-12 h-[1px] bg-[#C5BDAE]/40 mx-auto" />
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#F4F1EA] font-light">
                Next: {nextChapter.title}
              </p>
              <p className="text-xs font-sans text-[#93969B]">
                Scroll to enter Chapter {nextChapter.number} ({nextChapter.photoCount} photos)
              </p>
            </div>
          </EditorialContainer>
        </div>
      )}

      {/* Final Chapter Completion Milestone */}
      {isLastChapter && (
        <div className="py-20 sm:py-28 text-center bg-[#000000] border-t border-white/[0.10]">
          <EditorialContainer>
            <div className="max-w-xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C5BDAE]/30 bg-[#111317] text-[#C5BDAE] text-xs font-mono uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-[#C5BDAE]" />
                {totalChapters} FOLDER CHAPTERS • {totalPhotos} MOMENTS ARCHIVED
              </div>
              <h3 className="font-editorial text-4xl sm:text-6xl text-[#F4F1EA] font-light">
                Four Years, One Brotherhood.
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#93969B] leading-relaxed font-light">
                "From our first hesitant hello in Year 1 to every summit, fest, bus journey, and milestone—these memories belong to us forever."
              </p>
            </div>
          </EditorialContainer>
        </div>
      )}
    </article>
  )
}
