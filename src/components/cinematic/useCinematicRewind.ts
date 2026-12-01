import { useState, useEffect, useRef, useCallback } from 'react'
import type { MemoryPhoto } from '@/data/types'
import {
  buildAdaptiveMemorySequence,
  type CinematicMemoryStage,
} from './MemorySequence'
import { prefersReducedMotion } from '@/animations/motion'

interface UseCinematicRewindOptions {
  photos: MemoryPhoto[]
  autoPlay?: boolean
  stageDuration?: number
  containerRef: React.RefObject<HTMLDivElement | null>
}

export function useCinematicRewind({
  photos,
  autoPlay = true,
  stageDuration = 5.2,
  containerRef,
}: UseCinematicRewindOptions) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [stages, setStages] = useState<CinematicMemoryStage[]>([])
  const [currentStageIndex, setCurrentStageIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(autoPlay)
  const [progress, setProgress] = useState(0) // 0 to 1 across full sequence
  const [isVisible, setIsVisible] = useState(false)

  const timerRef = useRef<number | null>(null)
  const startTimeRef = useRef<number>(0)
  const elapsedInStageRef = useRef<number>(0)

  // 1. Detect viewport breakpoint
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      if (width < 768) {
        setViewport('mobile')
      } else if (width < 1024) {
        setViewport('tablet')
      } else {
        setViewport('desktop')
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // 2. Build adaptive stages when photos or viewport change
  useEffect(() => {
    const generated = buildAdaptiveMemorySequence(photos, {
      viewport,
      stageDuration,
    })
    setStages(generated)
  }, [photos, viewport, stageDuration])

  // 3. Preload next hero photograph
  useEffect(() => {
    if (stages.length === 0) return

    const nextIndex = (currentStageIndex + 1) % stages.length
    const nextHero = stages[nextIndex]?.heroPhoto
    if (nextHero?.src) {
      const img = new Image()
      img.src = encodeURI(nextHero.src)
    }
  }, [currentStageIndex, stages])

  // 4. IntersectionObserver: Pause when off-screen, resume when visible
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        setIsVisible(entry.isIntersecting && entry.intersectionRatio >= 0.35)
      },
      {
        threshold: [0, 0.35, 0.8],
      }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [containerRef])

  // 5. Navigation functions
  const goToStage = useCallback(
    (index: number) => {
      if (stages.length === 0) return
      const safeIndex = (index + stages.length) % stages.length
      setCurrentStageIndex(safeIndex)
      elapsedInStageRef.current = 0
      startTimeRef.current = performance.now()
    },
    [stages.length]
  )

  const nextStage = useCallback(() => {
    goToStage(currentStageIndex + 1)
  }, [currentStageIndex, goToStage])

  const prevStage = useCallback(() => {
    goToStage(currentStageIndex - 1)
  }, [currentStageIndex, goToStage])

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev)
  }, [])

  const restart = useCallback(() => {
    goToStage(0)
    setIsPlaying(true)
  }, [goToStage])

  // 6. Playback tick animation loop
  useEffect(() => {
    if (!isPlaying || !isVisible || stages.length === 0 || prefersReducedMotion()) {
      if (timerRef.current) cancelAnimationFrame(timerRef.current)
      return
    }

    startTimeRef.current = performance.now() - elapsedInStageRef.current

    const tick = (now: number) => {
      const stage = stages[currentStageIndex]
      const durationMs = (stage?.durationSeconds ?? stageDuration) * 1000

      const elapsed = now - startTimeRef.current
      elapsedInStageRef.current = elapsed

      // Compute total progress 0..1
      const totalDuration = stages.reduce((acc, s) => acc + s.durationSeconds, 0) * 1000
      const previousStagesDuration = stages
        .slice(0, currentStageIndex)
        .reduce((acc, s) => acc + s.durationSeconds, 0) * 1000
      const currentTotalProgress = Math.min(1, (previousStagesDuration + elapsed) / totalDuration)
      setProgress(currentTotalProgress)

      if (elapsed >= durationMs) {
        // Transition to next stage
        elapsedInStageRef.current = 0
        setCurrentStageIndex((prev) => (prev + 1) % stages.length)
        startTimeRef.current = now
      } else {
        timerRef.current = requestAnimationFrame(tick)
      }
    }

    timerRef.current = requestAnimationFrame(tick)

    return () => {
      if (timerRef.current) cancelAnimationFrame(timerRef.current)
    }
  }, [isPlaying, isVisible, currentStageIndex, stages, stageDuration])

  // 7. Keyboard Navigation (Space to play/pause, Left/Right arrows)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isVisible) return

      // Ignore if user is inside an input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return
      }

      if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      } else if (e.code === 'ArrowRight') {
        e.preventDefault()
        nextStage()
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault()
        prevStage()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isVisible, togglePlay, nextStage, prevStage])

  const currentStage = stages[currentStageIndex] || null

  return {
    viewport,
    stages,
    currentStage,
    currentStageIndex,
    isPlaying,
    isVisible,
    progress,
    totalStages: stages.length,
    goToStage,
    nextStage,
    prevStage,
    togglePlay,
    restart,
  }
}

