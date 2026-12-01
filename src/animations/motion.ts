import { gsap } from './gsap'

/**
 * Checks if the user prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Creates an editorial text mask reveal where words/lines slide up from behind an overflow-hidden mask.
 */
export function createTextMaskReveal(
  targets: gsap.DOMTarget,
  trigger: gsap.DOMTarget,
  options: {
    start?: string
    stagger?: number
    duration?: number
  } = {}
) {
  if (prefersReducedMotion()) {
    gsap.set(targets, { opacity: 1, y: 0 })
    return null
  }

  return gsap.from(targets, {
    yPercent: 105,
    opacity: 0,
    duration: options.duration ?? 1.2,
    stagger: options.stagger ?? 0.08,
    ease: 'power3.out',
    scrollTrigger: {
      trigger,
      start: options.start ?? 'top 85%',
      toggleActions: 'play none none none',
    },
  })
}

/**
 * Creates a subtle blur-to-focus and slight scale-down reveal mimicking optical lens focusing.
 */
export function createBlurToFocusReveal(
  target: gsap.DOMTarget,
  trigger: gsap.DOMTarget,
  options: {
    start?: string
    duration?: number
    scaleFrom?: number
    blurFrom?: number
  } = {}
) {
  if (prefersReducedMotion()) {
    gsap.set(target, { opacity: 1, filter: 'blur(0px)', scale: 1 })
    return null
  }

  return gsap.fromTo(
    target,
    {
      opacity: 0,
      scale: options.scaleFrom ?? 1.08,
      filter: `blur(${options.blurFrom ?? 10}px)`,
    },
    {
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      duration: options.duration ?? 1.6,
      ease: 'power2.out',
      scrollTrigger: {
        trigger,
        start: options.start ?? 'top 85%',
        toggleActions: 'play none none none',
      },
    }
  )
}

/**
 * Creates subtle optical parallax on background/photography elements during scroll.
 */
export function createParallaxEffect(
  target: gsap.DOMTarget,
  trigger: gsap.DOMTarget,
  options: {
    yPercent?: number
    start?: string
    end?: string
  } = {}
) {
  if (prefersReducedMotion()) return null

  return gsap.to(target, {
    yPercent: options.yPercent ?? 15,
    ease: 'none',
    scrollTrigger: {
      trigger,
      start: options.start ?? 'top bottom',
      end: options.end ?? 'bottom top',
      scrub: 1,
    },
  })
}
