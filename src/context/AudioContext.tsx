import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Music } from 'lucide-react'

interface AudioContextType {
  isPlaying: boolean
  needsGesture: boolean
  currentTime: number
  duration: number
  progress: number
}

const AudioContext = createContext<AudioContextType | null>(null)

export const AUDIO_TRACK_SRC = '/audio/nanban-audio.mp3'

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const hasUnlockedRef = useRef(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [needsGesture, setNeedsGesture] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.loop = true
    audio.muted = false
    audio.volume = 0.75

    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0)
    }

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0)
    }

    const onPlay = () => {
      hasUnlockedRef.current = true
      setIsPlaying(true)
      setNeedsGesture(false)
    }

    const onEnded = () => {
      audio.currentTime = 0
      audio.play().catch(() => {})
    }

    const unlockEvents: Array<keyof WindowEventMap> = [
      'touchstart',
      'touchend',
      'pointerdown',
      'pointerup',
      'mousedown',
      'click',
      'keydown',
    ]

    const removeUnlockListeners = () => {
      unlockEvents.forEach((evt) => {
        window.removeEventListener(evt, handleGestureUnlock, true)
      })
    }

    const attemptPlay = (fromGesture = false) => {
      if (!audio) return
      if (!audio.paused) {
        hasUnlockedRef.current = true
        setIsPlaying(true)
        setNeedsGesture(false)
        removeUnlockListeners()
        return
      }

      // Ensure source is loaded on mobile browsers that ignore preload="auto" before interaction
      if (fromGesture && audio.readyState === 0) {
        audio.load()
      }

      const playPromise = audio.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            hasUnlockedRef.current = true
            setIsPlaying(true)
            setNeedsGesture(false)
            removeUnlockListeners()
          })
          .catch(() => {
            if (!fromGesture) {
              setNeedsGesture(true)
            }
          })
      }
    }

    const handleGestureUnlock = () => {
      // Unlock Web Audio context if present (helps activate iOS Safari audio session)
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof window.AudioContext }).webkitAudioContext
        if (AudioCtx) {
          const ctx = new AudioCtx()
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {})
          }
          setTimeout(() => {
            ctx.close().catch(() => {})
          }, 300)
        }
      } catch {
        // Ignore if AudioContext unavailable
      }

      attemptPlay(true)
    }

    const handleVisibilityResume = () => {
      if (document.visibilityState === 'visible' && hasUnlockedRef.current && audio.paused) {
        audio.play().catch(() => {})
      }
    }

    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('ended', onEnded)
    document.addEventListener('visibilitychange', handleVisibilityResume)

    unlockEvents.forEach((evt) => {
      window.addEventListener(evt, handleGestureUnlock, { capture: true, passive: true })
    })

    // Attempt immediate autoplay on load
    attemptPlay(false)

    return () => {
      removeUnlockListeners()
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('ended', onEnded)
      document.removeEventListener('visibilitychange', handleVisibilityResume)
      audio.pause()
    }
  }, [])

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <AudioContext.Provider
      value={{
        isPlaying,
        needsGesture,
        currentTime,
        duration,
        progress,
      }}
    >
      {/* DOM-mounted audio element with playsInline for iOS Safari & mobile Chrome compatibility */}
      <audio
        ref={audioRef}
        src={AUDIO_TRACK_SRC}
        preload="auto"
        loop
        autoPlay
        playsInline
        aria-hidden="true"
        className="hidden"
      />

      {children}

      {/* Shown only when mobile/browser autoplay policy requires one initial tap; disappears forever once music starts */}
      {needsGesture && !isPlaying && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              const audio = audioRef.current
              if (!audio) return
              if (audio.readyState === 0) audio.load()
              audio.play().catch(() => {})
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#08090B]/90 backdrop-blur-md border border-[#C5BDAE]/45 text-[#F4F1EA] text-xs font-sans tracking-wide shadow-2xl animate-pulse cursor-pointer"
          >
            <Music className="w-3.5 h-3.5 text-[#C5BDAE]" />
            <span>Tap anywhere to start music</span>
          </button>
        </div>
      )}
    </AudioContext.Provider>
  )
}

export function useAudio() {
  const ctx = useContext(AudioContext)
  if (!ctx) {
    throw new Error('useAudio must be used within an AudioProvider')
  }
  return ctx
}
