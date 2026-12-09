import React, { useEffect, useRef, useState } from 'react'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'
import { ArrowDown } from 'lucide-react'

interface CinematicHeroProps {
  onExploreClick?: () => void
  totalPhotos?: number
}

export const CinematicHero: React.FC<CinematicHeroProps> = ({
  onExploreClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const bgImageRef = useRef<HTMLImageElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const openingQuoteRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const bottomBarRef = useRef<HTMLDivElement>(null)
  const scrollIndicatorRef = useRef<HTMLDivElement>(null)
  const preludeOverlayRef = useRef<HTMLDivElement>(null)
  const preludeTextRef = useRef<HTMLDivElement>(null)
  const heroTlRef = useRef<gsap.core.Timeline | null>(null)

  const [imageLoaded, setImageLoaded] = useState(false)
  const [showPrelude, setShowPrelude] = useState(() => !prefersReducedMotion())

  // Primary actual group photo: Hilltop mountain view (6560x3696, Xiaomi 14 Civi)
  const heroPhotoSrc = '/images/memories/IMG_20260615_154605.jpg'
  const heroThumbSrc = '/images/thumbnails/IMG_20260615_154605.jpg'

  useEffect(() => {
    const runPrelude = !prefersReducedMotion()
    const ctx = gsap.context(() => {
      // 0. Optional brief opening emotional prelude veil
      if (runPrelude && preludeOverlayRef.current && preludeTextRef.current) {
        gsap.set(preludeTextRef.current, { opacity: 0, y: 14 })
        const preludeTl = gsap.timeline({
          onComplete: () => setShowPrelude(false),
        })
        preludeTl
          .to(preludeTextRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
          })
          .to(preludeOverlayRef.current, {
            opacity: 0,
            duration: 0.85,
            delay: 1.5,
            ease: 'power2.inOut',
          })
      }

      // 1. Initial dark state
      gsap.set(overlayRef.current, { opacity: 1 })
      gsap.set(bgImageRef.current, { scale: 1.14, opacity: 0 })
      gsap.set(openingQuoteRef.current, { y: 18, opacity: 0 })
      gsap.set(titleRef.current, { y: 45, opacity: 0 })
      gsap.set(subtitleRef.current, { y: 25, opacity: 0 })
      gsap.set(quoteRef.current, { y: 20, opacity: 0 })
      gsap.set(bottomBarRef.current, { opacity: 0 })

      // Master documentary entrance timeline (snappy cinematic reveal)
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        delay: runPrelude ? 2.1 : 0.05,
      })
      heroTlRef.current = tl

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
      // Opening emotional line
      .to(
        openingQuoteRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
        },
        '-=0.8'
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
        '-=0.55'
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
        gsap.to([openingQuoteRef.current, titleRef.current, subtitleRef.current, quoteRef.current], {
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

  // Dismiss opening prelude immediately if user clicks, scrolls, or presses a key
  const dismissPrelude = () => {
    setShowPrelude(false)
    heroTlRef.current?.play(2.1)
  }

  useEffect(() => {
    if (!showPrelude) return

    const handleSkip = () => {
      setShowPrelude(false)
      heroTlRef.current?.play(2.1)
    }
    window.addEventListener('wheel', handleSkip, { passive: true, once: true })
    window.addEventListener('touchstart', handleSkip, { passive: true, once: true })
    window.addEventListener('keydown', handleSkip, { once: true })

    return () => {
      window.removeEventListener('wheel', handleSkip)
      window.removeEventListener('touchstart', handleSkip)
      window.removeEventListener('keydown', handleSkip)
    }
  }, [showPrelude])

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
      {/* 0. Brief Theatrical Emotional Opening Prelude */}
      {showPrelude && (
        <div
          ref={preludeOverlayRef}
          onClick={dismissPrelude}
          className="fixed inset-0 z-50 bg-[#050608] flex items-center justify-center px-6 cursor-pointer"
          aria-label="Opening quote"
        >
          <div ref={preludeTextRef} className="max-w-2xl text-center space-y-4">
            <p className="font-editorial italic text-2xl sm:text-4xl text-[#F4F1EA]/95 font-light leading-relaxed tracking-wide">
              "We didn't realize we were making memories — we just knew we were living them together."
            </p>
            <div className="w-16 h-[1px] bg-[#C5BDAE]/55 mx-auto" />
          </div>
        </div>
      )}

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
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-8" />

      {/* 3. Center Cinematic Typography Spread */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 my-auto text-left">
        <div className="max-w-4xl space-y-6 sm:space-y-8">
          {/* Persistent Emotional Opening Quote at Page Start */}
          <div ref={openingQuoteRef} className="max-w-2xl">
            <p className="font-editorial italic text-lg sm:text-2xl text-[#D7CCB8]/95 font-light leading-relaxed [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
              "We didn't realize we were making memories — we just knew we were living them together."
            </p>
          </div>

          {/* Main Title: Massive Editorial Serif */}
          <h1
            ref={titleRef}
            className="font-editorial text-6xl sm:text-8xl md:text-9xl lg:text-[10.5rem] font-light text-[#F4F1EA] leading-[0.84] tracking-[-0.04em] [text-shadow:0_12px_48px_rgba(0,0,0,0.85)]"
          >
            THE REWIND
          </h1>

          {/* Subtitle Stack */}
          <div ref={subtitleRef} className="space-y-2">
            <div className="flex items-baseline gap-4 sm:gap-6 flex-wrap">
              <span className="font-editorial text-2xl sm:text-4xl lg:text-5xl tracking-[0.1em] text-[#F4F1EA] uppercase font-normal">
                FOUR YEARS.
              </span>
              <span className="font-editorial text-2xl sm:text-4xl lg:text-5xl tracking-[0.1em] text-[#D7CCB8] uppercase font-light">
                ONE STORY.
              </span>
            </div>
            <div className="w-28 sm:w-40 h-[1px] bg-gradient-to-r from-[#C5BDAE]/90 to-transparent mt-2" />
          </div>

          {/* Documentary Narrative Quote */}
          <div ref={quoteRef} className="pt-3 max-w-2xl">
            <blockquote className="border-l-2 border-[#C5BDAE]/55 pl-5 py-1">
              <p className="font-editorial italic text-xl sm:text-3xl text-[#F4F1EA]/95 font-light leading-snug [text-shadow:0_4px_24px_rgba(0,0,0,0.8)]">
                "Some people become a part of every memory."
              </p>
            </blockquote>
          </div>
        </div>
      </div>

      {/* 4. Bottom Animated Scroll Indicator */}
      <div
        ref={bottomBarRef}
        className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pb-8 sm:pb-12 flex items-center justify-center"
      >
        <div
          ref={scrollIndicatorRef}
          onClick={handleScrollDown}
          className="group flex flex-col items-center gap-2.5 cursor-pointer"
        >
          <div className="w-5 h-8 rounded-full border border-white/25 group-hover:border-[#C5BDAE]/70 flex items-start justify-center p-1 transition-colors">
            <div className="w-1 h-2 rounded-full bg-[#C5BDAE] animate-bounce" />
          </div>
          <ArrowDown className="w-3.5 h-3.5 text-[#93969B] group-hover:text-[#C5BDAE] transition-transform group-hover:translate-y-0.5" />
        </div>
      </div>
    </section>
  )
}
