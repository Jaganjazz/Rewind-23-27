import React, { useEffect, useRef } from 'react'
import type { FolderChapter, MemoryPhoto } from '@/data/types'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'
import { CinematicFrame } from '@/components/editorial/CinematicFrame'
import { EditorialContainer } from '@/components/editorial/EditorialGrid'
import { Film, Calendar, Folder, MoveRight, ArrowRight, Sparkles } from 'lucide-react'

interface FolderChapterSectionProps {
  chapter: FolderChapter
  isLastChapter?: boolean
  nextChapter?: FolderChapter | null
  onPhotoClick?: (photo: MemoryPhoto) => void
}

export const FolderChapterSection: React.FC<FolderChapterSectionProps> = ({
  chapter,
  isLastChapter = false,
  nextChapter = null,
  onPhotoClick,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const featuredFrameRef = useRef<HTMLDivElement>(null)
  const supportingRef = useRef<HTMLDivElement>(null)
  const horizontalSectionRef = useRef<HTMLDivElement>(null)
  const horizontalTrackRef = useRef<HTMLDivElement>(null)
  const transitionRef = useRef<HTMLDivElement>(null)

  // Identify featured photo and remaining photos
  const featuredFolderPhoto =
    chapter.photos.find((p) => p.id === chapter.featuredPhotoId) ||
    chapter.photos[0] ||
    null

  // Convert FolderPhoto to MemoryPhoto for uniform handlers
  const toMemoryPhoto = (p: typeof chapter.photos[0]): MemoryPhoto => ({
    id: p.id,
    order: 1,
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
    caption: `${chapter.title} • ${p.filename}`,
    exif: p.date ? { DateTime: p.date } : null,
  })

  const remainingPhotos = chapter.photos.filter((p) => p.id !== featuredFolderPhoto?.id)
  const supportingPhotos = remainingPhotos.slice(0, 2)
  const galleryPhotos = remainingPhotos.length > 2 ? remainingPhotos.slice(2) : []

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
            duration: 1.2,
            stagger: 0.08,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          })
        }

        if (fades.length > 0) {
          gsap.from(fades, {
            opacity: 0,
            y: 18,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 75%',
              toggleActions: 'play none none none',
            },
          })
        }
      }

      // 2. Blur-to-Focus & Parallax on Featured Photograph
      if (featuredFrameRef.current) {
        const img = featuredFrameRef.current.querySelector('img')
        if (img) {
          gsap.fromTo(
            img,
            {
              filter: 'blur(14px)',
              scale: 1.08,
              opacity: 0.35,
            },
            {
              filter: 'blur(0px)',
              scale: 1.0,
              opacity: 1,
              duration: 1.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: featuredFrameRef.current,
                start: 'top 78%',
                toggleActions: 'play none none none',
              },
            }
          )

          gsap.to(img, {
            yPercent: 7,
            ease: 'none',
            scrollTrigger: {
              trigger: featuredFrameRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          })
        }
      }

      // 3. Supporting Frames Stagger
      if (supportingRef.current) {
        const frames = supportingRef.current.querySelectorAll('figure')
        if (frames.length > 0) {
          gsap.from(frames, {
            y: 35,
            opacity: 0,
            duration: 1.1,
            stagger: 0.18,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: supportingRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          })
        }
      }

      // 4. Pinned Horizontal Filmstrip for Desktop (>= 1024px) when more than 3 gallery photos exist
      const track = horizontalTrackRef.current
      const container = horizontalSectionRef.current

      if (track && container && window.innerWidth >= 1024 && galleryPhotos.length > 2) {
        const scrollDistance = track.scrollWidth - window.innerWidth + 140

        gsap.to(track, {
          x: -scrollDistance,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: () => `+=${scrollDistance * 1.05}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
      }

      // 5. Exit Transition Card Reveal
      if (transitionRef.current && !isLastChapter) {
        const card = transitionRef.current.querySelector('.transition-card')
        if (card) {
          gsap.fromTo(
            card,
            { scale: 0.96, opacity: 0.5 },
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
  }, [chapter.id, galleryPhotos.length, isLastChapter])

  return (
    <article
      ref={sectionRef}
      id={chapter.id}
      className="relative bg-[#08090B] text-[#F4F1EA] border-b border-white/[0.12]"
      data-chapter-number={chapter.number}
      data-chapter-title={chapter.title}
    >
      {/* 1. Chapter Intro Header with Metadata & Text Masking */}
      <header ref={headerRef} className="pt-24 sm:pt-32 pb-16 sm:pb-20 border-b border-white/[0.08]">
        <EditorialContainer>
          <div className="space-y-6 max-w-5xl">
            {/* Folder & Chapter Badges */}
            <div className="reveal-fade flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs tracking-[0.25em] text-[#C5BDAE] uppercase font-bold px-3 py-1 rounded border border-[#C5BDAE]/40 bg-[#111317]">
                CHAPTER {chapter.number}
              </span>

              {chapter.parentFolder && (
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#C5BDAE]/80 uppercase px-2 py-0.5 rounded bg-white/[0.05] border border-white/10">
                  {chapter.parentFolder}
                </span>
              )}

              <span className="flex items-center gap-1.5 font-mono text-[10.5px] tracking-wider text-[#93969B] uppercase">
                <Folder className="w-3 h-3 text-[#C5BDAE]" />
                <span className="truncate max-w-[240px] sm:max-w-none">{chapter.folderPath}</span>
              </span>

              <span className="hidden sm:inline w-1 h-1 rounded-full bg-white/20" />

              <span className="flex items-center gap-1.5 font-mono text-[10.5px] tracking-wider text-[#93969B]">
                <Calendar className="w-3 h-3 text-[#C5BDAE]" />
                <span>{chapter.dateRange}</span>
              </span>
            </div>

            {/* Oversized Masked Chapter Title */}
            <div className="overflow-hidden">
              <h2 className="mask-inner font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-light text-[#F4F1EA] leading-[0.88] tracking-[-0.035em]">
                {chapter.title}
              </h2>
            </div>

            {/* Subtitle & Narrative */}
            <div className="reveal-fade grid grid-cols-1 md:grid-cols-12 gap-8 pt-3 items-baseline">
              <div className="md:col-span-4">
                <span className="block font-sans text-xs tracking-[0.25em] uppercase text-[#C5BDAE] font-medium mb-2">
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
                <div className="mt-4 flex items-center gap-4 text-xs font-mono text-[#C5BDAE]">
                  <span className="flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-[#C5BDAE]" />
                    {chapter.photoCount} PHOTOGRAPHS CONNECTED
                  </span>
                </div>
              </div>
            </div>
          </div>
        </EditorialContainer>
      </header>

      {/* 2. Featured Photograph Spread */}
      {featuredFolderPhoto && (
        <section ref={featuredFrameRef} className="py-16 sm:py-24 border-b border-white/[0.08] bg-[#08090B]">
          <EditorialContainer>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5BDAE]" />
                <span className="font-sans text-[10px] tracking-[0.28em] text-[#C5BDAE] uppercase font-semibold">
                  LANDMARK FRAME • CHAPTER {chapter.number}
                </span>
              </div>
              <span className="font-mono text-xs text-[#93969B] tracking-wider uppercase">
                {featuredFolderPhoto.width} × {featuredFolderPhoto.height} PX • {featuredFolderPhoto.fileSizeFormatted}
              </span>
            </div>

            <CinematicFrame
              src={featuredFolderPhoto.src}
              thumbnail={featuredFolderPhoto.thumbnail}
              alt={featuredFolderPhoto.filename}
              aspectRatio={featuredFolderPhoto.orientation === 'portrait' ? '4/5' : '16/9'}
              figNumber={`${chapter.number}.1`}
              caption={featuredFolderPhoto.filename}
              meta={`${featuredFolderPhoto.fileSizeFormatted} • ${featuredFolderPhoto.date || chapter.dateRange}`}
              onClick={() => onPhotoClick && onPhotoClick(toMemoryPhoto(featuredFolderPhoto))}
            />
          </EditorialContainer>
        </section>
      )}

      {/* 3. Supporting Moments (Diptych) */}
      {supportingPhotos.length > 0 && (
        <section ref={supportingRef} className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#111317]/25">
          <EditorialContainer>
            <div className="mb-8">
              <span className="font-sans text-[10px] tracking-[0.28em] text-[#93969B] uppercase font-medium">
                SUPPORTING MOMENTS
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA] font-light mt-1">
                Visual Fragments of {chapter.title}
              </h3>
            </div>

            <div className={`grid grid-cols-1 ${supportingPhotos.length > 1 ? 'md:grid-cols-2' : ''} gap-8 lg:gap-12`}>
              {supportingPhotos.map((photo, sIdx) => (
                <CinematicFrame
                  key={photo.id}
                  src={photo.src}
                  thumbnail={photo.thumbnail}
                  alt={photo.filename}
                  aspectRatio="4/3"
                  figNumber={`${chapter.number}.${sIdx + 2}`}
                  caption={photo.filename}
                  meta={`${photo.fileSizeFormatted} • ${photo.date || chapter.dateRange}`}
                  onClick={() => onPhotoClick && onPhotoClick(toMemoryPhoto(photo))}
                />
              ))}
            </div>
          </EditorialContainer>
        </section>
      )}

      {/* 4. Horizontal Pinned Filmstrip Archive Reel (for larger folders) */}
      {galleryPhotos.length > 0 && (
        <section
          ref={horizontalSectionRef}
          className="relative py-16 sm:py-24 overflow-hidden border-b border-white/[0.08]"
        >
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 mb-8 flex items-baseline justify-between gap-4">
            <div>
              <span className="font-sans text-[10px] tracking-[0.28em] text-[#C5BDAE] uppercase font-semibold">
                CHAPTER {chapter.number} ARCHIVE REEL
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA] font-light mt-1">
                Chronology Filmstrip ({galleryPhotos.length} Frames)
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#93969B]">
              <span className="hidden sm:inline">PINNED SCROLL / SWIPE</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5BDAE]" />
            </div>
          </div>

          <div className="w-full overflow-x-auto lg:overflow-visible scrollbar-none px-6 sm:px-10 lg:px-16">
            <div
              ref={horizontalTrackRef}
              className="flex items-center gap-6 sm:gap-8 w-max pb-4"
            >
              {galleryPhotos.map((photo, pIdx) => {
                const memPhoto = toMemoryPhoto(photo)
                return (
                  <div
                    key={photo.id}
                    onClick={() => onPhotoClick && onPhotoClick(memPhoto)}
                    className="group relative w-72 sm:w-96 shrink-0 bg-[#111317] border border-white/[0.12] hover:border-[#C5BDAE]/60 transition-all duration-300 cursor-pointer overflow-hidden text-left shadow-lg"
                  >
                    <div className="relative aspect-[4/3] w-full bg-[#08090B] overflow-hidden">
                      <img
                        src={encodeURI(photo.src)}
                        alt={photo.filename}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 filter contrast-[1.04]"
                      />
                      <div className="absolute inset-0 bg-radial-gradient pointer-events-none opacity-40 group-hover:opacity-15 transition-opacity" />
                      <div className="absolute top-2 left-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#08090B]/85 backdrop-blur-md text-[#C5BDAE] border border-white/10">
                          #{pIdx + 4}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 bg-[#08090B] border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#93969B]">
                      <span className="truncate max-w-[180px] text-[#F4F1EA]/90 font-sans" title={photo.filename}>
                        {photo.filename}
                      </span>
                      <span className="shrink-0 text-[10px] text-[#C5BDAE]">
                        {photo.width}×{photo.height}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Chapter Exit Transition Card */}
      {!isLastChapter && nextChapter && (
        <div ref={transitionRef} className="py-20 sm:py-28 text-center bg-[#111317]/35 relative overflow-hidden">
          <EditorialContainer>
            <div className="transition-card max-w-lg mx-auto space-y-4 p-8 rounded-lg border border-white/[0.08] bg-[#08090B]/85 backdrop-blur-md shadow-2xl">
              <span className="text-[10px] font-mono tracking-[0.3em] text-[#C5BDAE] uppercase font-semibold flex items-center justify-center gap-2">
                <span>CHAPTER {chapter.number} CONCLUDED</span>
                <MoveRight className="w-3.5 h-3.5 text-[#C5BDAE]" />
              </span>
              <div className="w-12 h-[1px] bg-[#C5BDAE]/50 mx-auto" />
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#F4F1EA] font-light">
                Proceeding to Chapter {nextChapter.number}: {nextChapter.title}
              </p>
              <p className="text-xs font-sans text-[#93969B] uppercase tracking-widest">
                Scroll to enter the next sequence ({nextChapter.photoCount} photos)
              </p>
            </div>
          </EditorialContainer>
        </div>
      )}

      {/* Final Chapter Completion Milestone */}
      {isLastChapter && (
        <div className="py-24 sm:py-32 text-center bg-[#08090B] border-t border-white/[0.12]">
          <EditorialContainer>
            <div className="max-w-xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C5BDAE]/30 bg-[#111317] text-[#C5BDAE] text-xs font-mono uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-[#C5BDAE]" />
                19 FOLDER CHAPTERS • 153 MOMENTS ARCHIVED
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

