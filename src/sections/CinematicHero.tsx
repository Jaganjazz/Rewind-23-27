import React, { useEffect, useRef, useState } from 'react'
import { gsap } from '@/animations/gsap'
import { ArrowDown, Sparkles } from 'lucide-react'

interface CinematicHeroProps {
  onExploreClick?: () => void
  totalPhotos?: number
}

export const CinematicHero: React.FC<CinematicHeroProps> = ({
  onExploreClick,
  totalPhotos = 191,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const bgImageRef = useRef<HTMLImageElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const bottomBarRef = useRef<HTMLDivElement>(null)
  const scrollIndicatorRef = useRef<HTMLDivElement>(null)

  const [imageLoaded, setImageLoaded] = useState(false)

  // Primary actual group photo: Hilltop mountain view (6560x3696, Xiaomi 14 Civi)
  const heroPhotoSrc = '/images/memories/IMG_20260615_154605.jpg'
  const heroThumbSrc = '/images/thumbnails/IMG_20260615_154605.jpg'

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Initial dark state
      gsap.set(overlayRef.current, { opacity: 1 })
      gsap.set(bgImageRef.current, { scale: 1.14, opacity: 0 })
      gsap.set(titleRef.current, { y: 45, opacity: 0 })
      gsap.set(subtitleRef.current, { y: 25, opacity: 0 })
      gsap.set(quoteRef.current, { y: 20, opacity: 0 })
      gsap.set(bottomBarRef.current, { opacity: 0 })

      // Master documentary entrance timeline (snappy cinematic reveal)
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        delay: 0.05,
      })

      // Image fade and crisp cinematic zoom
      tl.to(bgImageRef.current, {
        opacity: 0.58,
        scale: 1.04,
        duration: 1.1,
        ease: 'power2.out',
      })
      // Lift the darkest overlay veil
      .to(
        overlayRef.current,
        {
          opacity: 0.45,
          duration: 0.9,
        },
        '-=0.95'
      )
      // Staggered typography entrance
      .to(
        titleRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power4.out',
        },
        '-=0.75'
      )
      .to(
        subtitleRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
        },
        '-=0.5'
      )
      .to(
        quoteRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
        },
        '-=0.45'
      )
      .to(
        bottomBarRef.current,
        {
          opacity: 1,
          duration: 0.5,
        },
        '-=0.35'
      )

      // Continuous subtle ambient drift on the photograph
      gsap.to(bgImageRef.current, {
        scale: 1.0,
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      // ScrollTrigger Parallax
      if (containerRef.current && bgImageRef.current) {
        gsap.to(bgImageRef.current, {
          yPercent: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })

        // Content fade out on scroll into next section
        gsap.to([titleRef.current, subtitleRef.current, quoteRef.current], {
          opacity: 0,
          y: -40,
          stagger: 0.05,
          ease: 'power1.in',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: '60% top',
            scrub: true,
          },
        })
      }
    }, containerRef)

    return () => ctx.revert()
  }, [])

  const handleScrollDown = () => {
    if (onExploreClick) {
      onExploreClick()
    } else {
      window.scrollTo({
        top: window.innerHeight,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[calc(100svh-3.5rem)] min-h-[540px] sm:h-[calc(100svh-5rem)] sm:min-h-[640px] max-h-[1040px] overflow-hidden bg-[#08090B] flex flex-col justify-between select-none"
    >
      {/* 1. Cinematic Background Photograph with Ken Burns scale */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#08090B]">
        <img
          ref={bgImageRef}
          src={imageLoaded ? heroPhotoSrc : heroThumbSrc}
          alt="The Rewind — Friendship Group Photograph"
          onLoad={() => setImageLoaded(true)}
          className="w-full h-full object-cover object-center filter contrast-[1.06] brightness-[0.92]"
        />

        {/* Initial Darkness / Veil */}
        <div
          ref={overlayRef}
          className="absolute inset-0 bg-[#08090B] pointer-events-none transition-opacity"
        />

        {/* Atmospheric Overlays */}
        {/* Deep Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(8,9,11,0.85)_100%)] pointer-events-none" />
        
        {/* Top Fade for Navigation Legibility */}
        <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-[#08090B]/90 via-[#08090B]/40 to-transparent pointer-events-none" />
        
        {/* Bottom Smooth Transition into Next Section */}
        <div className="absolute bottom-0 inset-x-0 h-72 bg-gradient-to-t from-[#08090B] via-[#08090B]/80 to-transparent pointer-events-none" />

        {/* Subtle Warm 35mm Film Tint */}
        <div className="absolute inset-0 bg-[#C5BDAE]/[0.03] mix-blend-color pointer-events-none" />
      </div>

      {/* 2. Top Spacer */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 pt-4 sm:pt-8" />

      {/* 3. Center Cinematic Typography Spread */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 my-auto text-left">
        <div className="max-w-4xl space-y-4 sm:space-y-8">
          {/* Main Title: Massive Editorial Serif */}
          <h1
            ref={titleRef}
            className="font-editorial text-[3.25rem] sm:text-8xl md:text-9xl lg:text-[10rem] font-light text-[#F4F1EA] leading-[0.88] sm:leading-[0.85] tracking-[-0.04em] drop-shadow-2xl"
          >
            THE REWIND
          </h1>

          {/* Subtitle Stack */}
          <div ref={subtitleRef} className="space-y-1">
            <div className="flex items-baseline gap-2.5 sm:gap-6 flex-wrap">
              <span className="font-editorial text-xl sm:text-4xl lg:text-5xl tracking-[0.08em] text-[#F4F1EA]/95 uppercase font-normal">
                FOUR YEARS.
              </span>
              <span className="font-editorial text-xl sm:text-4xl lg:text-5xl tracking-[0.08em] text-[#C5BDAE] uppercase font-light">
                ONE STORY.
              </span>
            </div>
            <div className="w-20 sm:w-32 h-[1px] bg-gradient-to-r from-[#C5BDAE]/80 to-transparent mt-2" />
          </div>

          {/* Documentary Narrative Quote */}
          <div ref={quoteRef} className="pt-1 sm:pt-2 max-w-xl">
            <blockquote className="border-l border-[#C5BDAE]/40 pl-3.5 sm:pl-4 py-0.5">
              <p className="font-editorial italic text-base sm:text-2xl text-[#F4F1EA]/90 font-light leading-snug">
                "Some people become a part of every memory."
              </p>
            </blockquote>
          </div>
        </div>
      </div>

      {/* 4. Bottom Animated Scroll Indicator */}
      <div
        ref={bottomBarRef}
        className="relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 pb-6 sm:pb-12 flex flex-col sm:flex-row items-center sm:items-end justify-center sm:justify-between gap-4 sm:gap-6"
      >
        <div className="hidden sm:block w-36" aria-hidden="true" />

        {/* Center/Right: Animated Scroll Cue */}
        <div
          ref={scrollIndicatorRef}
          onClick={handleScrollDown}
          className="group flex flex-col items-center gap-2.5 cursor-pointer"
        >
          <span className="text-[10px] font-sans tracking-[0.3em] uppercase text-[#93969B] group-hover:text-[#F4F1EA] transition-colors">
            SCROLL TO ENTER
          </span>
          <div className="w-5 h-8 rounded-full border border-white/20 group-hover:border-[#C5BDAE]/60 flex items-start justify-center p-1 transition-colors">
            <div className="w-1 h-2 rounded-full bg-[#C5BDAE] animate-bounce" />
          </div>
          <ArrowDown className="w-3.5 h-3.5 text-[#93969B] group-hover:text-[#C5BDAE] transition-transform group-hover:translate-y-0.5" />
        </div>

        {/* Right: Frame Counter */}
        <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-[#C5BDAE] tracking-widest uppercase">
          <Sparkles className="w-3 h-3 text-[#C5BDAE]" />
          <span>{totalPhotos} ARCHIVED MOMENTS</span>
        </div>
      </div>
    </section>
  )
}
