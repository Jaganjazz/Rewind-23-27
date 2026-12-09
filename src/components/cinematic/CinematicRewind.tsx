import React, { useEffect, useMemo, useRef, useState } from 'react'
import type { MemoryPhoto } from '@/data/types'
import { prefersReducedMotion } from '@/animations/motion'
import { FilmBurnEffect, type FilmBurnRef } from './FilmBurnEffect'
import { MemoryLightbox } from '@/components/gallery/MemoryLightbox'
import {
  Play,
  Pause,
  Sparkles,
  ArrowDown,
  Maximize2,
  Minimize2,
  Gauge,
} from 'lucide-react'
import './cinematic-rewind.css'

interface CinematicRewindProps {
  photos: MemoryPhoto[]
  onContinueToTimeline?: () => void
}

/**
 * Interleaves photos round-robin across folders/categories so every marquee row
 * showcases diverse memories from all chapters without consecutive repeats.
 */
function buildDiverseMarqueePool(allPhotos: MemoryPhoto[]): MemoryPhoto[] {
  const displayable = allPhotos.filter(
    (p) => !p.isEmpty && !p.filename.toLowerCase().endsWith('.heic')
  )
  if (displayable.length === 0) return []

  const byCategory = new Map<string, MemoryPhoto[]>()
  for (const photo of displayable) {
    const key = photo.category || 'Memories'
    const list = byCategory.get(key) || []
    list.push(photo)
    byCategory.set(key, list)
  }

  const buckets = Array.from(byCategory.values())
  const interleaved: MemoryPhoto[] = []
  let idx = 0
  let added = true

  while (added) {
    added = false
    for (const bucket of buckets) {
      if (idx < bucket.length) {
        interleaved.push(bucket[idx])
        added = true
      }
    }
    idx++
  }

  return interleaved
}

interface MarqueeRowProps {
  items: MemoryPhoto[]
  direction: 'left' | 'right'
  durationSeconds: number
  isPaused: boolean
  rowHeightClass: string
  dimmed?: boolean
  onPhotoClick: (photo: MemoryPhoto) => void
}

const MarqueeRow: React.FC<MarqueeRowProps> = ({
  items,
  direction,
  durationSeconds,
  isPaused,
  rowHeightClass,
  dimmed = false,
  onPhotoClick,
}) => {
  if (items.length === 0) return null

  const renderHalf = (halfKey: string) => (
    <div className="flex shrink-0 items-center gap-3.5 sm:gap-5 pr-3.5 sm:pr-5">
      {items.map((photo, idx) => {
        const ratio =
          photo.aspectRatio ||
          (photo.width && photo.height ? photo.width / photo.height : 1.3333)
        // Clamp extreme panoramas/tall strips lightly so marquee cadence stays rhythmic
        const safeRatio = Math.max(0.65, Math.min(1.85, ratio))
        const displaySrc = photo.thumbnail ? encodeURI(photo.thumbnail) : encodeURI(photo.src)

        return (
          <div
            key={`${halfKey}-${photo.id}-${idx}`}
            onClick={() => onPhotoClick(photo)}
            role="button"
            tabIndex={0}
            aria-label={photo.category ? `${photo.category} memory` : 'Memory photograph'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onPhotoClick(photo)
              }
            }}
            style={{
              aspectRatio: String(safeRatio),
              opacity: dimmed ? 0.72 : 1,
            }}
            className={`marquee-card ${rowHeightClass} ${
              dimmed ? '' : 'ring-1 ring-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.9)]'
            }`}
          >
            <img
              src={displaySrc}
              alt={photo.category || 'Memory photograph'}
              loading="eager"
              decoding="async"
            />
            <div className="marquee-card-caption">
              <span className="block truncate">{photo.category || 'Memory'}</span>
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="marquee-row">
      <div
        className={`marquee-track ${
          direction === 'left' ? 'marquee-track-left' : 'marquee-track-right'
        }`}
        style={{
          animationDuration: `${durationSeconds}s`,
          animationPlayState: isPaused ? 'paused' : 'running',
        }}
      >
        {renderHalf('a')}
        {renderHalf('b')}
      </div>
    </div>
  )
}

export const CinematicRewind: React.FC<CinematicRewindProps> = ({
  photos,
  onContinueToTimeline,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null)
  const filmBurnRef = useRef<FilmBurnRef>(null)

  const [lightboxPhoto, setLightboxPhoto] = useState<MemoryPhoto | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion())
  const [isVisible, setIsVisible] = useState(true)
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 1.5 | 2>(1)

  const diversePool = useMemo(() => buildDiverseMarqueePool(photos), [photos])

  // Split pool into 3 rich non-overlapping strips for staggered parallax marquee
  const { topRow, centerRow, bottomRow } = useMemo(() => {
    const t: MemoryPhoto[] = []
    const c: MemoryPhoto[] = []
    const b: MemoryPhoto[] = []

    // Cap per-row length around ~18 frames for crisp memory usage & smooth loop speed
    const slice = diversePool.slice(0, 54)
    slice.forEach((p, idx) => {
      if (idx % 3 === 0) c.push(p)
      else if (idx % 3 === 1) t.push(p)
      else b.push(p)
    })

    // Ensure every row has at least a few photos if collection is small
    const fallback = diversePool.slice(0, 12)
    return {
      topRow: t.length >= 6 ? t : fallback,
      centerRow: c.length >= 6 ? c : fallback,
      bottomRow: b.length >= 6 ? b : fallback,
    }
  }, [diversePool])

  // Pause marquee when scrolled off-screen to preserve GPU/battery
  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        setIsVisible(entry.isIntersecting)
      },
      { threshold: 0.1 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Occasional warm 35mm film-burn accent while marquee plays
  useEffect(() => {
    if (!isPlaying || !isVisible || prefersReducedMotion()) return

    const id = window.setInterval(() => {
      filmBurnRef.current?.trigger()
    }, 11000)

    return () => window.clearInterval(id)
  }, [isPlaying, isVisible])

  // Spacebar toggles play/pause when section is visible
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isVisible || lightboxPhoto) return
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return
      if (e.code === 'Space') {
        e.preventDefault()
        setIsPlaying((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isVisible, lightboxPhoto])

  const toggleFullscreen = () => {
    if (!sectionRef.current) return
    if (!document.fullscreenElement) {
      sectionRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {})
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }

  const cycleSpeed = () => {
    setSpeedMultiplier((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1))
  }

  const handleScrollToTimeline = () => {
    if (onContinueToTimeline) {
      onContinueToTimeline()
    } else {
      document.getElementById('story-timeline')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const effectivePaused = !isPlaying || !isVisible || Boolean(lightboxPhoto) || prefersReducedMotion()

  return (
    <section
      ref={sectionRef}
      id="cinematic-rewind"
      className="cinematic-rewind-root relative w-full h-screen min-h-[680px] flex flex-col justify-center"
      aria-label="The Rewind Infinite Memory Marquee"
    >
      {/* 1. Deep Vignette, Ambient Glow, and Edge Fade Masks */}
      <div className="cinematic-vignette" />
      <div className="cinematic-ambient-glow" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 bg-gradient-to-r from-black via-black/65 to-transparent z-30" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 bg-gradient-to-l from-black via-black/65 to-transparent z-30" />

      {/* Optical Film Burn Overlay */}
      <FilmBurnEffect ref={filmBurnRef} />

      {/* 2. Top HUD Bar */}
      <header className="cinematic-hud-top">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#C5BDAE] animate-pulse" />
          <div className="flex flex-col">
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#C5BDAE] uppercase font-semibold">
              THE REWIND • INFINITE MEMORY STREAM
            </span>
            <span className="text-[11px] font-editorial italic text-white/75 hidden sm:inline">
              2023 — 2027 • {diversePool.length} Archived Moments
            </span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-[#08090B]/70 backdrop-blur-md text-[#C5BDAE] text-[11px] font-editorial tracking-wider">
          <Sparkles className="w-3 h-3 text-[#C5BDAE]" />
          <span>Hover any strip to pause • Click to inspect</span>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-2 rounded border border-white/10 bg-[#08090B]/60 backdrop-blur-md text-[#93969B] hover:text-[#F4F1EA] hover:border-white/25 transition-colors cursor-pointer"
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          aria-label="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </header>

      {/* 3. Infinite 3-Row Parallax Photo Marquee */}
      <div className="marquee-stage">
        <MarqueeRow
          items={topRow}
          direction="right"
          durationSeconds={Math.round(36 / speedMultiplier)}
          isPaused={effectivePaused}
          rowHeightClass="h-[115px] sm:h-[145px] lg:h-[175px]"
          dimmed
          onPhotoClick={(p) => setLightboxPhoto(p)}
        />

        <MarqueeRow
          items={centerRow}
          direction="left"
          durationSeconds={Math.round(28 / speedMultiplier)}
          isPaused={effectivePaused}
          rowHeightClass="h-[185px] sm:h-[230px] lg:h-[275px]"
          onPhotoClick={(p) => setLightboxPhoto(p)}
        />

        <MarqueeRow
          items={bottomRow}
          direction="right"
          durationSeconds={Math.round(40 / speedMultiplier)}
          isPaused={effectivePaused}
          rowHeightClass="h-[115px] sm:h-[145px] lg:h-[175px]"
          dimmed
          onPhotoClick={(p) => setLightboxPhoto(p)}
        />
      </div>

      {/* 4. Bottom Emotional Quote */}
      <div className="cinematic-quote-container">
        <p className="cinematic-quote-text text-base sm:text-lg md:text-xl">
          "You only know the value of a moment when it becomes a memory."
        </p>
      </div>

      {/* 5. Bottom HUD Controls */}
      <footer className="cinematic-hud-bottom">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 bg-[#08090B]/80 backdrop-blur-md text-[#F4F1EA] hover:border-[#C5BDAE]/60 transition-all text-xs font-mono tracking-widest uppercase cursor-pointer"
            title={isPlaying ? 'Pause marquee' : 'Resume marquee'}
            aria-label={isPlaying ? 'Pause marquee' : 'Resume marquee'}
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
            onClick={cycleSpeed}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-white/10 bg-[#08090B]/70 text-[#C5BDAE] hover:border-white/25 transition-colors text-[10px] font-mono tracking-widest cursor-pointer"
            title="Cycle marquee speed"
            aria-label="Cycle marquee speed"
          >
            <Gauge className="w-3 h-3" />
            <span>{speedMultiplier}x</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleScrollToTimeline}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#C5BDAE]/30 bg-[#111317]/85 text-[#C5BDAE] hover:text-[#F4F1EA] hover:border-[#C5BDAE] transition-all text-[10px] font-mono tracking-widest uppercase cursor-pointer"
          title="Continue to story timeline chapters"
        >
          <span className="hidden sm:inline">EXPLORE CHAPTERS</span>
          <ArrowDown className="w-3 h-3" />
        </button>
      </footer>

      {/* 6. Fullscreen Lightbox Inspection */}
      {lightboxPhoto && (
        <MemoryLightbox
          photo={lightboxPhoto}
          allPhotos={diversePool}
          onClose={() => setLightboxPhoto(null)}
          onNavigate={(newIdx) => {
            if (diversePool[newIdx]) setLightboxPhoto(diversePool[newIdx])
          }}
        />
      )}
    </section>
  )
}
