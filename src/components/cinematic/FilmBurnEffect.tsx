import { useImperativeHandle, forwardRef, useRef } from 'react'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'

export interface FilmBurnRef {
  trigger: () => void
}

interface FilmBurnEffectProps {
  className?: string
}

export const FilmBurnEffect = forwardRef<FilmBurnRef, FilmBurnEffectProps>(({ className = '' }, ref) => {
  const burnContainerRef = useRef<HTMLDivElement>(null)
  const primaryBurnRef = useRef<HTMLDivElement>(null)
  const secondaryBurnRef = useRef<HTMLDivElement>(null)

  useImperativeHandle(ref, () => ({
    trigger: () => {
      if (prefersReducedMotion()) return

      const primary = primaryBurnRef.current
      const secondary = secondaryBurnRef.current

      if (!primary || !secondary) return

      // Randomize light leak focal position
      const positions = [
        { x: '75%', y: '25%', origin: 'top right' },
        { x: '20%', y: '40%', origin: 'center left' },
        { x: '80%', y: '70%', origin: 'bottom right' },
        { x: '50%', y: '15%', origin: 'top center' },
      ]
      const pick = positions[Math.floor(Math.random() * positions.length)]

      primary.style.setProperty('--burn-x', pick.x)
      primary.style.setProperty('--burn-y', pick.y)
      primary.style.transformOrigin = pick.origin

      // Kill any active burn tweens
      gsap.killTweensOf([primary, secondary])

      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
      })

      // Warm flash & rapid organic expansion
      tl.set([primary, secondary], { opacity: 0, scale: 0.95 })
        .to(primary, {
          opacity: 0.88,
          scale: 1.15,
          duration: 0.35,
          ease: 'power4.in',
        })
        .to(
          secondary,
          {
            opacity: 0.55,
            duration: 0.45,
            ease: 'sine.out',
          },
          '-=0.2'
        )
        // Soft cinematic dissipation into dark space
        .to(primary, {
          opacity: 0,
          scale: 1.25,
          duration: 0.95,
          ease: 'power3.out',
        })
        .to(
          secondary,
          {
            opacity: 0,
            duration: 0.8,
            ease: 'power2.out',
          },
          '-=0.7'
        )
    },
  }))

  return (
    <div
      ref={burnContainerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <div ref={primaryBurnRef} className="cinematic-film-burn" />
      <div ref={secondaryBurnRef} className="cinematic-film-burn-secondary" />
    </div>
  )
})

FilmBurnEffect.displayName = 'FilmBurnEffect'
