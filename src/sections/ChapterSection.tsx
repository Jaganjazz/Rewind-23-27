import React, { useEffect, useRef } from 'react'
import type { Chapter, MemoryPhoto } from '@/data/types'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'
import { CinematicFrame } from '@/components/editorial/CinematicFrame'
import { EditorialContainer } from '@/components/editorial/EditorialGrid'
import { ArrowRight, Film, Sparkles, MoveRight } from 'lucide-react'

interface ChapterSectionProps {
  chapter: Chapter
  photos: MemoryPhoto[]
  isLastChapter?: boolean
  onPhotoClick?: (photo: MemoryPhoto) => void
}

export const ChapterSection: React.FC<ChapterSectionProps> = ({
  chapter,
  photos,
  isLastChapter = false,
  onPhotoClick,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const featuredFrameRef = useRef<HTMLDivElement>(null)
  const supportingRef = useRef<HTMLDivElement>(null)
  const horizontalSectionRef = useRef<HTMLDivElement>(null)
  const horizontalTrackRef = useRef<HTMLDivElement>(null)
  const transitionRef = useRef<HTMLDivElement>(null)

  // Identify featured photo and supporting photos
  const featuredPhoto =
    photos.find((p) => p.id === chapter.featuredPhotoId) ||
    photos[0] ||
    null

  const supportingPhotos = photos.filter((p) => p.id !== featuredPhoto?.id).slice(0, 2)
  const galleryPhotos = photos.filter((p) => p.id !== featuredPhoto?.id)

  useEffect(() => {
    // If reduced motion is requested, render static state cleanly
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      // 1. Staggered Text Mask Reveal on Header
      if (headerRef.current) {
        const maskedLines = headerRef.current.querySelectorAll('.mask-inner')
        const fades = headerRef.current.querySelectorAll('.reveal-fade')

        if (maskedLines.length > 0) {
          gsap.from(maskedLines, {
            yPercent: 110,
            duration: 1.3,
            stagger: 0.1,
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
            y: 20,
            duration: 1.0,
            stagger: 0.12,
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
          // Blur-to-focus reveal
          gsap.fromTo(
            img,
            {
              filter: 'blur(12px)',
              scale: 1.08,
              opacity: 0.4,
            },
            {
              filter: 'blur(0px)',
              scale: 1.0,
              opacity: 1,
              duration: 1.8,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: featuredFrameRef.current,
                start: 'top 80%',
                toggleActions: 'play none none none',
              },
            }
          )

          // Subtle optical parallax
          gsap.to(img, {
            yPercent: 8,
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

      // 3. Supporting Diptych Reveals
      if (supportingRef.current) {
        const frames = supportingRef.current.querySelectorAll('figure')
        if (frames.length > 0) {
          gsap.from(frames, {
            y: 40,
            opacity: 0,
            duration: 1.2,
            stagger: 0.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: supportingRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          })
        }
      }

      // 4. Horizontal Gallery Pinned Scroll for Desktop (>= 1024px)
      const track = horizontalTrackRef.current
      const container = horizontalSectionRef.current

      if (track && container && window.innerWidth >= 1024 && galleryPhotos.length > 2) {
        const scrollDistance = track.scrollWidth - window.innerWidth + 120

        gsap.to(track, {
          x: -scrollDistance,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: () => `+=${scrollDistance * 1.05}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })
      }

      // 5. Pinned Chapter Transition Card (Desktop >= 1024px)
      if (transitionRef.current && !isLastChapter && window.innerWidth >= 1024) {
        gsap.fromTo(
          transitionRef.current.querySelector('.transition-card'),
          {
            scale: 0.96,
            opacity: 0.6,
          },
          {
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: transitionRef.current,
              start: 'top 80%',
              end: 'center center',
              scrub: 0.5,
            },
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [galleryPhotos.length, isLastChapter])

  return (
    <article
      ref={sectionRef}
      id={chapter.id}
      className="relative bg-[#08090B] text-[#F4F1EA] border-b border-white/[0.12]"
    >
      {/* 1. Chapter Intro Header with Text Masking */}
      <div ref={headerRef} className="pt-24 sm:pt-32 pb-16 sm:pb-20 border-b border-white/[0.08]">
        <EditorialContainer>
          <div className="space-y-6 max-w-5xl">
            {/* Chapter Pill / Number */}
            <div className="reveal-fade flex items-center gap-3">
              <span className="font-mono text-xs tracking-[0.25em] text-[#C5BDAE] uppercase font-bold px-2.5 py-1 rounded border border-[#C5BDAE]/30 bg-[#111317]">
                CHAPTER {chapter.number}
              </span>
              <span className="w-8 h-[1px] bg-white/15" />
              <span className="font-sans text-[11px] tracking-[0.22em] text-[#93969B] uppercase">
                {chapter.subtitle}
              </span>
            </div>

            {/* Oversized Chapter Title with Overflow-Hidden Text Masking */}
            <div className="overflow-hidden">
              <h2 className="mask-inner font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-light text-[#F4F1EA] leading-[0.88] tracking-[-0.035em]">
                {chapter.title}
              </h2>
            </div>

            {/* Description & Narrative Quote */}
            <div className="reveal-fade grid grid-cols-1 md:grid-cols-12 gap-8 pt-4 items-baseline">
              <div className="md:col-span-4">
                {chapter.quote && (
                  <p className="font-editorial italic text-xl sm:text-2xl text-[#C5BDAE] font-light leading-snug">
                    "{chapter.quote}"
                  </p>
                )}
              </div>
              <div className="md:col-span-8">
                <p className="font-sans text-base sm:text-lg text-[#93969B] leading-relaxed font-light">
                  {chapter.description}
                </p>
                <div className="mt-4 flex items-center gap-4 text-xs font-mono text-[#C5BDAE]/80">
                  <span className="flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-[#C5BDAE]" />
                    {photos.length} PHOTOGRAPHS CONNECTED
                  </span>
                </div>
              </div>
            </div>
          </div>
        </EditorialContainer>
      </div>

      {/* 2. Featured Photograph Spread with Blur-to-Focus & Parallax */}
      {featuredPhoto && (
        <section ref={featuredFrameRef} className="py-16 sm:py-24 border-b border-white/[0.08] bg-[#08090B]">
          <EditorialContainer>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5BDAE]" />
                <span className="font-sans text-[10px] tracking-[0.28em] text-[#C5BDAE] uppercase font-semibold">
                  FEATURED COMPOSITION • CHAPTER {chapter.number}
                </span>
              </div>
              <span className="font-mono text-xs text-[#93969B] tracking-wider uppercase">
                {featuredPhoto.width} × {featuredPhoto.height} PX
              </span>
            </div>

            <CinematicFrame
              src={featuredPhoto.src}
              thumbnail={featuredPhoto.thumbnail}
              alt={featuredPhoto.filename}
              aspectRatio="16/9"
              figNumber={`${chapter.number}.1`}
              caption={featuredPhoto.filename}
              meta={featuredPhoto.fileSizeFormatted}
              onClick={() => onPhotoClick && onPhotoClick(featuredPhoto)}
            />
          </EditorialContainer>
        </section>
      )}

      {/* 3. Supporting Image Compositions (Diptych) */}
      {supportingPhotos.length >= 2 && (
        <section ref={supportingRef} className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#111317]/25">
          <EditorialContainer>
            <div className="mb-8">
              <span className="font-sans text-[10px] tracking-[0.28em] text-[#93969B] uppercase font-medium">
                SUPPORTING MOMENTS
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl text-[#F4F1EA] font-light mt-1">
                Visual Fragments of Chapter {chapter.number}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              <CinematicFrame
                src={supportingPhotos[0].src}
                thumbnail={supportingPhotos[0].thumbnail}
                alt={supportingPhotos[0].filename}
                aspectRatio="4/3"
                figNumber={`${chapter.number}.2`}
                caption={supportingPhotos[0].filename}
                meta={supportingPhotos[0].fileSizeFormatted}
                onClick={() => onPhotoClick && onPhotoClick(supportingPhotos[0])}
              />
              <CinematicFrame
                src={supportingPhotos[1].src}
                thumbnail={supportingPhotos[1].thumbnail}
                alt={supportingPhotos[1].filename}
                aspectRatio="4/3"
                figNumber={`${chapter.number}.3`}
                caption={supportingPhotos[1].filename}
                meta={supportingPhotos[1].fileSizeFormatted}
                onClick={() => onPhotoClick && onPhotoClick(supportingPhotos[1])}
              />
            </div>
          </EditorialContainer>
        </section>
      )}

      {/* 4. Horizontal Image Gallery */}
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
                Horizontal Chronology Filmstrip
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#93969B]">
              <span className="hidden sm:inline">PINNED SCRUB OR SWIPE</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5BDAE]" />
            </div>
          </div>

          {/* Horizontal Track Container */}
          <div className="w-full overflow-x-auto lg:overflow-visible scrollbar-none px-6 sm:px-10 lg:px-16">
            <div
              ref={horizontalTrackRef}
              className="flex items-center gap-6 sm:gap-8 w-max pb-4"
            >
              {galleryPhotos.map((photo, pIdx) => {
                const displaySrc = photo.thumbnail ? encodeURI(photo.thumbnail) : encodeURI(photo.src)
                return (
                  <div
                    key={photo.id}
                    onClick={() => onPhotoClick && onPhotoClick(photo)}
                    className="group relative w-72 sm:w-96 shrink-0 bg-[#111317] border border-white/[0.12] hover:border-[#C5BDAE]/60 transition-all duration-300 cursor-pointer overflow-hidden text-left"
                  >
                    {/* Image Box */}
                    <div className="relative aspect-[4/3] w-full bg-[#08090B] overflow-hidden">
                      <img
                        src={displaySrc}
                        alt={photo.filename}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 filter contrast-[1.04]"
                      />
                      {/* Vignette */}
                      <div className="absolute inset-0 bg-radial-gradient pointer-events-none opacity-40 group-hover:opacity-20 transition-opacity" />

                      {/* Pill */}
                      <div className="absolute top-2 left-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#08090B]/85 backdrop-blur-md text-[#C5BDAE] border border-white/10">
                          #{photo.order ?? pIdx + 1}
                        </span>
                      </div>
                    </div>

                    {/* Meta Bar */}
                    <div className="p-3 bg-[#08090B] border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#93969B]">
                      <span className="truncate max-w-[180px] text-[#F4F1EA]/90 font-sans" title={photo.filename}>
                        {photo.filename}
                      </span>
                      <span className="shrink-0 text-[10px] text-[#C5BDAE]">
                        {photo.width && photo.height ? `${photo.width}×${photo.height}` : photo.fileFormat}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Pinned Chapter Transition Card */}
      {!isLastChapter && (
        <div ref={transitionRef} className="py-20 sm:py-28 text-center bg-[#111317]/40 relative overflow-hidden">
          <EditorialContainer>
            <div className="transition-card max-w-lg mx-auto space-y-4 p-8 rounded-lg border border-white/[0.08] bg-[#08090B]/80 backdrop-blur-md shadow-2xl">
              <span className="text-[10px] font-mono tracking-[0.3em] text-[#C5BDAE] uppercase font-semibold flex items-center justify-center gap-2">
                <span>CHAPTER {chapter.number} CONCLUDED</span>
                <MoveRight className="w-3.5 h-3.5 text-[#C5BDAE]" />
              </span>
              <div className="w-12 h-[1px] bg-[#C5BDAE]/50 mx-auto" />
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#F4F1EA] font-light">
                Proceeding to Chapter 0{chapter.order + 1}...
              </p>
              <p className="text-xs font-sans text-[#93969B] uppercase tracking-widest">
                Scroll to enter the next sequence
              </p>
            </div>
          </EditorialContainer>
        </div>
      )}

      {/* Last Chapter Milestone Marker */}
      {isLastChapter && (
        <div className="py-24 sm:py-32 text-center bg-[#08090B] border-t border-white/[0.12]">
          <EditorialContainer>
            <div className="max-w-xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C5BDAE]/30 bg-[#111317] text-[#C5BDAE] text-xs font-mono uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-[#C5BDAE]" />
                EPILOGUE • CHRONICLE COMPLETE
              </div>
              <h3 className="font-editorial text-4xl sm:text-6xl text-[#F4F1EA] font-light">
                Four Years, One Story.
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#93969B] leading-relaxed font-light">
                "We walk in as strangers, leave as brothers, and carry every photograph into eternity."
              </p>
            </div>
          </EditorialContainer>
        </div>
      )}
    </article>
  )
}
