import React, { useRef, useEffect, useState } from 'react'
import type { MemoryPhoto } from '@/data/types'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'
import { FloatingPhoto } from './FloatingPhoto'
import { FilmBurnEffect, type FilmBurnRef } from './FilmBurnEffect'
import { useCinematicRewind } from './useCinematicRewind'
import { MemoryLightbox } from '@/components/gallery/MemoryLightbox'
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  ArrowDown,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import './cinematic-rewind.css'

interface CinematicRewindProps {
  photos: MemoryPhoto[]
  onContinueToTimeline?: () => void
}

export const CinematicRewind: React.FC<CinematicRewindProps> = ({
  photos,
  onContinueToTimeline,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const heroContainerRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const filmBurnRef = useRef<FilmBurnRef>(null)

  const [lightboxPhoto, setLightboxPhoto] = useState<MemoryPhoto | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const {
    stages,
    currentStage,
    currentStageIndex,
    isPlaying,
    progress,
    totalStages,
    goToStage,
    nextStage,
    prevStage,
    togglePlay,
    restart,
  } = useCinematicRewind({
    photos,
    autoPlay: true,
    stageDuration: 2.8,
    containerRef: sectionRef,
  })

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!sectionRef.current) return

    if (!document.fullscreenElement) {
      sectionRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {})
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }

  // Master Stage Transition Animation with GSAP
  useEffect(() => {
    if (!currentStage || prefersReducedMotion()) return

    const heroEl = heroContainerRef.current
    if (!heroEl) return

    // Trigger film burn if stage config has filmBurn
    if (currentStage.hasFilmBurn && filmBurnRef.current) {
      filmBurnRef.current.trigger()
    }

    const ctx = gsap.context(() => {
      // Determine entrance coordinates based on stage entry direction
      let startX = 0
      let startY = 0
      let startScale = 0.82
      let startRotation = (Math.random() * 8 - 4)

      switch (currentStage.entryDirection) {
        case 'bottom-right':
          startX = 80
          startY = 60
          startRotation = 5
          break
        case 'left':
          startX = -90
          startY = -15
          startRotation = -4
          break
        case 'top-right':
          startX = 75
          startY = -50
          startRotation = 6
          break
        case 'bottom-left':
          startX = -70
          startY = 55
          startRotation = -5
          break
        case 'depth':
        default:
          startX = 0
          startY = 0
          startScale = 0.65
          startRotation = 2
          break
      }

      // 1. Hero Entrance Timeline: Scale up, focus pull from blur, opacity increase
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
      })

      // Soft dip on the quote during the transition
      if (quoteRef.current) {
        gsap.to(quoteRef.current, {
          opacity: 0.65,
          duration: 0.2,
          y: 3,
          ease: 'power2.out',
          onComplete: () => {
            gsap.to(quoteRef.current, {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: 'power2.out',
            })
          },
        })
      }

      // Animate current hero into sharp focus briskly
      tl.fromTo(
        heroEl,
        {
          x: startX,
          y: startY,
          scale: startScale,
          opacity: 0.2,
          filter: 'blur(10px)',
          rotation: startRotation,
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          rotation: (currentStageIndex % 2 === 0 ? -1.5 : 1.5),
          duration: 0.75,
          ease: 'power3.out',
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [currentStageIndex, currentStage])

  // Initial Atmosphere Entrance (Quote and Stage fade in from deep black)
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (quoteRef.current) {
        gsap.fromTo(
          quoteRef.current,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            delay: 0.2,
            ease: 'power2.out',
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleHeroClick = (photo: MemoryPhoto) => {
    setLightboxPhoto(photo)
  }

  const handleSurroundingClick = (photo: MemoryPhoto) => {
    // If the user clicks any surrounding photo, jump to a stage featuring it or make it hero
    const matchingStageIndex = stages.findIndex((s) => s.heroPhoto.id === photo.id)
    if (matchingStageIndex !== -1) {
      goToStage(matchingStageIndex)
    } else {
      // Open immediately in full high resolution
      setLightboxPhoto(photo)
    }
  }

  const handleScrollToTimeline = () => {
    if (onContinueToTimeline) {
      onContinueToTimeline()
    } else {
      const el = document.getElementById('story-timeline')
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <section
      ref={sectionRef}
      id="cinematic-rewind"
      className="cinematic-rewind-root relative w-full h-screen min-h-[700px] flex flex-col justify-between"
      aria-label="The Rewind Cinematic Photo Memory Experience"
    >
      {/* 1. Deep Atmospheric Vignette & Lighting */}
      <div className="cinematic-vignette" />
      <div className="cinematic-ambient-glow" />

      {/* Optical Film Burn & Light Leak Overlay */}
      <FilmBurnEffect ref={filmBurnRef} />

      {/* 2. Top HUD Bar */}
      <header className="cinematic-hud-top">
        {/* Left: Section Label & Timeline Chapter */}
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#C5BDAE] animate-pulse" />
          <div className="flex flex-col">
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#C5BDAE] uppercase font-semibold">
              THE REWIND • FLOATING MEMORIES
            </span>
            <span className="text-[11px] font-editorial italic text-white/80 hidden sm:inline">
              {currentStage?.yearChapter || 'Documentary Photo Reel'}
            </span>
          </div>
        </div>

        {/* Center: Stage Moment Caption */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-[#08090B]/60 backdrop-blur-md text-[#C5BDAE] text-[11px] font-editorial tracking-wider">
          <Sparkles className="w-3 h-3 text-[#C5BDAE]" />
          <span>{currentStage?.momentTitle || 'Memories Floating in Space'}</span>
        </div>

        {/* Right: Controls & Fullscreen */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded border border-white/10 bg-[#08090B]/60 backdrop-blur-md text-[#93969B] hover:text-[#F4F1EA] hover:border-white/25 transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* 3. 3D Floating Stage with Central Hero & Surrounding Memories */}
      <div ref={stageRef} className="cinematic-stage-container flex-1">
        {currentStage && (
          <>
            {/* A. Surrounding Background Floating Photographs */}
            {currentStage.surroundingPhotos.map(({ photo, slot }) => (
              <FloatingPhoto
                key={`surround-${currentStageIndex}-${slot.id}-${photo.id}`}
                photo={photo}
                slot={slot}
                isHero={false}
                onClick={handleSurroundingClick}
              />
            ))}

            {/* B. Central Focal Hero Photograph */}
            <div ref={heroContainerRef} className="relative z-30">
              <FloatingPhoto
                key={`hero-${currentStage.heroPhoto.id}`}
                photo={currentStage.heroPhoto}
                slot={{
                  id: 'hero-slot',
                  xPercent: 0,
                  yPercent: 0,
                  rotationDeg: 0,
                  scale: 1,
                  blurPx: 0,
                  opacity: 1,
                  tier: 'hero',
                  drift: { deltaX: 0, deltaY: 0, deltaRot: 0, duration: 0 },
                }}
                isHero={true}
                heroRotation={currentStageIndex % 2 === 0 ? -1.5 : 1.5}
                onClick={handleHeroClick}
                priority={true}
              />
            </div>
          </>
        )}
      </div>

      {/* 4. Emotional Quote Positioned at Bottom Center */}
      <div ref={quoteRef} className="cinematic-quote-container">
        <blockquote className="space-y-1">
          <p className="cinematic-quote-text text-base sm:text-lg md:text-xl">
            "You only know the value of a moment when it becomes a memory."
          </p>
          <p className="cinematic-quote-sub">
            {currentStage ? `REEL 0${currentStageIndex + 1} • ${currentStage.momentTitle.toUpperCase()}` : 'THE REWIND 2023 — 2027'}
          </p>
        </blockquote>
      </div>

      {/* 5. Bottom HUD Controls Bar */}
      <footer className="cinematic-hud-bottom">
        {/* Left: Play/Pause & Stage Index Counter */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 bg-[#08090B]/80 backdrop-blur-md text-[#F4F1EA] hover:border-[#C5BDAE]/60 transition-all text-xs font-mono tracking-widest uppercase cursor-pointer"
            title={isPlaying ? 'Pause sequence' : 'Play sequence'}
            aria-label={isPlaying ? 'Pause sequence' : 'Play sequence'}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-[#C5BDAE]" />
                <span className="hidden sm:inline text-[10px]">PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#C5BDAE]" />
                <span className="hidden sm:inline text-[10px]">PLAY</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={restart}
            className="p-1.5 rounded-full border border-white/10 bg-[#08090B]/60 text-[#93969B] hover:text-[#F4F1EA] transition-colors cursor-pointer hidden sm:flex"
            title="Restart sequence"
            aria-label="Restart sequence"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <span className="text-[11px] font-mono text-[#93969B] tracking-widest">
            0{currentStageIndex + 1} / 0{totalStages}
          </span>
        </div>

        {/* Center: Stage Step Dots */}
        <div className="flex items-center gap-1.5 hidden md:flex">
          {stages.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => goToStage(idx)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === currentStageIndex
                  ? 'w-7 bg-[#C5BDAE]'
                  : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
              title={`Jump to ${st.momentTitle}`}
              aria-label={`Jump to stage ${idx + 1}: ${st.momentTitle}`}
            />
          ))}
        </div>

        {/* Right: Step Prev/Next & Scroll down cue */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={prevStage}
              className="p-1.5 rounded border border-white/10 bg-[#08090B]/60 text-[#93969B] hover:text-[#F4F1EA] hover:border-white/25 transition-colors cursor-pointer"
              title="Previous memory"
              aria-label="Previous memory"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextStage}
              className="p-1.5 rounded border border-white/10 bg-[#08090B]/60 text-[#93969B] hover:text-[#F4F1EA] hover:border-white/25 transition-colors cursor-pointer"
              title="Next memory"
              aria-label="Next memory"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleScrollToTimeline}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#C5BDAE]/30 bg-[#111317]/80 text-[#C5BDAE] hover:text-[#F4F1EA] hover:border-[#C5BDAE] transition-all text-[10px] font-mono tracking-widest uppercase cursor-pointer"
            title="Continue to story timeline chapters"
          >
            <span className="hidden sm:inline">EXPLORE CHAPTERS</span>
            <ArrowDown className="w-3 h-3" />
          </button>
        </div>
      </footer>

      {/* 6. Hairline Timeline Scrub Progress Bar */}
      <div className="cinematic-progress-bar" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="cinematic-progress-fill"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* 7. Lightbox Modal for Full Resolution Inspection */}
      {lightboxPhoto && (
        <MemoryLightbox
          photo={lightboxPhoto}
          allPhotos={photos}
          onClose={() => setLightboxPhoto(null)}
          onNavigate={(newIdx) => {
            if (photos[newIdx]) setLightboxPhoto(photos[newIdx])
          }}
        />
      )}
    </section>
  )
}
