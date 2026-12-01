import React, { useEffect, useRef, useState } from 'react'
import { gsap } from '@/animations/gsap'
import { useAudio } from '@/context/AudioContext'
import { ArrowDown, Volume2, VolumeX, Sparkles } from 'lucide-react'

interface CinematicHeroProps {
  onExploreClick?: () => void
}

export const CinematicHero: React.FC<CinematicHeroProps> = ({ onExploreClick }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const bgImageRef = useRef<HTMLImageElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const introLabelRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const bottomBarRef = useRef<HTMLDivElement>(null)
  const scrollIndicatorRef = useRef<HTMLDivElement>(null)

  const { isPlaying, togglePlay } = useAudio()
  const [imageLoaded, setImageLoaded] = useState(false)

  // Primary actual group photo: Hilltop mountain view (6560x3696, Xiaomi 14 Civi)
  const heroPhotoSrc = '/images/memories/IMG_20260615_154605.jpg'
  const heroThumbSrc = '/images/thumbnails/IMG_20260615_154605.jpg'

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Initial dark state
      gsap.set(overlayRef.current, { opacity: 1 })
      gsap.set(bgImageRef.current, { scale: 1.14, opacity: 0 })
      gsap.set(introLabelRef.current, { y: 20, opacity: 0 })
      gsap.set(titleRef.current, { y: 45, opacity: 0 })
      gsap.set(subtitleRef.current, { y: 25, opacity: 0 })
      gsap.set(quoteRef.current, { y: 20, opacity: 0 })
      gsap.set(bottomBarRef.current, { opacity: 0 })

      // Master documentary entrance timeline
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        delay: 0.2,
      })

      // Image fade and slow cinematic zoom
      tl.to(bgImageRef.current, {
        opacity: 0.58,
        scale: 1.04,
        duration: 2.4,
        ease: 'power2.out',
      })
      // Lift the darkest overlay veil
      .to(
        overlayRef.current,
        {
          opacity: 0.45,
          duration: 1.8,
        },
        '-=2.0'
      )
      // Staggered typography entrance
      .to(
        introLabelRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 1.0,
        },
        '-=1.4'
      )
      .to(
        titleRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 1.4,
          ease: 'power4.out',
        },
        '-=1.0'
      )
      .to(
        subtitleRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
        },
        '-=0.9'
      )
      .to(
        quoteRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
        },
        '-=0.7'
      )
      .to(
        bottomBarRef.current,
        {
          opacity: 1,
          duration: 1.0,
        },
        '-=0.5'
      )

      // Continuous subtle ambient drift on the photograph
      gsap.to(bgImageRef.current, {
        scale: 1.0,
        duration: 24,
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
        gsap.to([titleRef.current, subtitleRef.current, quoteRef.current, introLabelRef.current], {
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
      className="relative w-full h-screen min-h-[720px] max-h-[1100px] overflow-hidden bg-[#08090B] flex flex-col justify-between select-none"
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

      {/* 2. Top Header Metadata */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-8 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C5BDAE] animate-pulse" />
          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.28em] text-[#C5BDAE] uppercase font-semibold">
            PROLOGUE • THE OPENING SEQUENCE
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={togglePlay}
            className="group flex items-center gap-2 px-3 py-1.5 rounded border border-white/[0.12] bg-[#08090B]/60 backdrop-blur-md text-[#93969B] hover:text-[#F4F1EA] hover:border-white/25 transition-all text-[10px] font-mono tracking-widest uppercase cursor-pointer"
            title="Audio soundtrack toggle"
          >
            {isPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#C5BDAE] animate-pulse" />
                <span className="hidden sm:inline text-[#C5BDAE]">SOUNDTRACK : PLAYING</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#93969B] group-hover:text-[#F4F1EA]" />
                <span className="hidden sm:inline">SOUNDTRACK : MUTED</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3. Center Cinematic Typography Spread */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 my-auto text-left">
        <div className="max-w-4xl space-y-6 sm:space-y-8">
          {/* Small Introductory Label */}
          <div ref={introLabelRef} className="flex items-center gap-3">
            <span className="font-sans text-[10px] sm:text-[11px] tracking-[0.32em] text-[#C5BDAE] uppercase font-medium">
              AN ORIGINAL CHRONICLE OF BROTHERHOOD
            </span>
            <span className="w-8 h-[1px] bg-[#C5BDAE]/40" />
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#93969B] uppercase hidden sm:inline">
              2023 — 2027
            </span>
          </div>

          {/* Main Title: Massive Editorial Serif */}
          <h1
            ref={titleRef}
            className="font-editorial text-6xl sm:text-8xl md:text-9xl lg:text-[10rem] font-light text-[#F4F1EA] leading-[0.85] tracking-[-0.04em] drop-shadow-2xl"
          >
            THE REWIND
          </h1>

          {/* Subtitle Stack */}
          <div ref={subtitleRef} className="space-y-1">
            <div className="flex items-baseline gap-4 sm:gap-6 flex-wrap">
              <span className="font-editorial text-2xl sm:text-4xl lg:text-5xl tracking-[0.08em] text-[#F4F1EA]/95 uppercase font-normal">
                FOUR YEARS.
              </span>
              <span className="font-editorial text-2xl sm:text-4xl lg:text-5xl tracking-[0.08em] text-[#C5BDAE] uppercase font-light">
                ONE STORY.
              </span>
            </div>
            <div className="w-24 sm:w-32 h-[1px] bg-gradient-to-r from-[#C5BDAE]/80 to-transparent mt-2" />
          </div>

          {/* Documentary Narrative Quote */}
          <div ref={quoteRef} className="pt-2 max-w-xl">
            <blockquote className="border-l border-[#C5BDAE]/40 pl-4 py-0.5 space-y-1">
              <p className="font-editorial italic text-lg sm:text-2xl text-[#F4F1EA]/90 font-light leading-snug">
                "Some people become a part of every memory."
              </p>
              <footer className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#93969B]">
                — The Hilltop Summit • Western Ghats Expedition
              </footer>
            </blockquote>
          </div>
        </div>
      </div>

      {/* 4. Bottom Metadata & Animated Scroll Indicator */}
      <div
        ref={bottomBarRef}
        className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pb-8 sm:pb-12 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6"
      >
        {/* Left: Frame Technical Metadata */}
        <div className="hidden sm:flex flex-col text-[10px] font-mono text-[#93969B]/80 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[#C5BDAE] font-semibold">FIG. 01</span>
            <span>•</span>
            <span>6560 × 3696 PX</span>
            <span>•</span>
            <span>LEICA OPTICS</span>
          </div>
          <span className="text-[9px] tracking-wider text-[#93969B]/60">
            LOCATION : 10°14'N 77°04'E • KODAIKANAL RIDGE
          </span>
        </div>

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
          <span>102 ARCHIVED MOMENTS</span>
        </div>
      </div>
    </section>
  )
}
