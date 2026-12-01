import React, { useRef, useEffect, useState } from 'react'
import type { MemoryPhoto } from '@/data/types'
import type { CinematicSlotConfig } from './MemorySequence'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'

interface FloatingPhotoProps {
  photo: MemoryPhoto
  slot: CinematicSlotConfig
  isHero?: boolean
  heroRotation?: number
  onClick?: (photo: MemoryPhoto) => void
  priority?: boolean
}

export const FloatingPhoto: React.FC<FloatingPhotoProps> = ({
  photo,
  slot,
  isHero = false,
  heroRotation = 0,
  onClick,
  priority = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)

  // Fast thumbnail if available, full src fallback
  const displaySrc = !hasError && photo.thumbnail && !isHero
    ? encodeURI(photo.thumbnail)
    : encodeURI(photo.src)

  // Floating drift animation for surrounding background photos
  useEffect(() => {
    if (isHero || prefersReducedMotion()) return

    const el = cardRef.current
    if (!el) return

    const { deltaX, deltaY, deltaRot, duration } = slot.drift

    const ctx = gsap.context(() => {
      // Sinusoidal floating drift
      gsap.to(el, {
        x: `+=${deltaX}`,
        y: `+=${deltaY}`,
        rotation: `+=${deltaRot}`,
        duration,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }, cardRef)

    return () => ctx.revert()
  }, [isHero, slot.drift])

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onClick) {
      onClick(photo)
    }
  }

  // Determine dimensions and aspect ratio style
  const aspectRatio = photo.aspectRatio || (photo.width && photo.height ? photo.width / photo.height : 1.33)
  const isLandscape = aspectRatio >= 1.0

  if (isHero) {
    return (
      <div
        ref={cardRef}
        onClick={handleClick}
        className="cinematic-hero-wrapper"
        style={{
          transform: `rotate(${heroRotation}deg)`,
          transformOrigin: 'center center',
        }}
        title={`Click to inspect ${photo.filename} in high resolution`}
        tabIndex={0}
        role="button"
        aria-label={`Featured photograph: ${photo.filename}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onClick?.(photo)
          }
        }}
      >
        <div
          className="cinematic-hero-frame"
          style={{
            width: isLandscape ? 'clamp(320px, 46vw, 760px)' : 'clamp(260px, 32vw, 540px)',
            aspectRatio: `${aspectRatio}`,
          }}
        >
          <img
            src={encodeURI(photo.src)}
            alt={photo.caption || photo.filename}
            loading={priority ? 'eager' : 'lazy'}
            onLoad={() => setImageLoaded(true)}
            onError={() => setHasError(true)}
            className={`transition-opacity duration-700 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          />

          {!imageLoaded && (
            <div className="absolute inset-0 bg-[#08090B] flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-white/20 border-t-[#C5BDAE] rounded-full animate-spin" />
            </div>
          )}

          {/* Film Grain Texture for the Photograph */}
          <div className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

          {/* Metadata Card Bar on Hover */}
          <div className="cinematic-card-meta flex items-center justify-between">
            <span className="font-mono truncate max-w-[200px]">{photo.filename}</span>
            <span className="text-[8px] text-[#C5BDAE] tracking-widest font-mono">
              {photo.width && photo.height ? `${photo.width}×${photo.height}` : 'ORIGINAL'}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // Surrounding background/midground photograph
  return (
    <div
      ref={cardRef}
      onClick={handleClick}
      className="cinematic-floating-card"
      style={{
        left: `calc(50% + ${slot.xPercent}%)`,
        top: `calc(50% + ${slot.yPercent}%)`,
        transform: `translate(-50%, -50%) rotate(${slot.rotationDeg}deg) scale(${slot.scale})`,
        filter: `blur(${slot.blurPx}px) brightness(0.72) contrast(1.05)`,
        opacity: slot.opacity,
        zIndex: slot.tier === 'midground' ? 20 : slot.tier === 'background' ? 12 : 8,
        width: isLandscape ? 'clamp(180px, 22vw, 320px)' : 'clamp(140px, 16vw, 240px)',
        aspectRatio: `${aspectRatio}`,
      }}
      title={`Click to focus on ${photo.filename}`}
      tabIndex={0}
      role="button"
      aria-label={`Floating memory: ${photo.filename}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.(photo)
        }
      }}
    >
      <img
        src={displaySrc}
        alt={photo.caption || photo.filename}
        loading="lazy"
        onLoad={() => setImageLoaded(true)}
        onError={() => setHasError(true)}
        className={`transition-opacity duration-700 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Metadata Bar on Hover */}
      <div className="cinematic-card-meta flex items-center justify-between">
        <span className="font-mono truncate max-w-[150px]">{photo.filename}</span>
        <span className="text-[7.5px] text-[#C5BDAE] tracking-widest">FOCUS</span>
      </div>
    </div>
  )
}

