import React, { createContext, useContext, useEffect, useRef, useState } from 'react'

interface AudioContextType {
  isPlaying: boolean
  currentTime: number
  duration: number
  progress: number
}

const AudioContext = createContext<AudioContextType | null>(null)

export const AUDIO_TRACK_SRC = '/audio/nanban-audio.mp3'

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const audio = new Audio(AUDIO_TRACK_SRC)
    audio.loop = true
    audio.preload = 'auto'
    audio.autoplay = true
    audio.muted = false
    audio.volume = 0.75
    audioRef.current = audio

    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0)
    }

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0)
    }

    const onPlay = () => {
      setIsPlaying(true)
    }

    const onEnded = () => {
      audio.currentTime = 0
      audio.play().catch(() => {})
    }

    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', tryPlay, true)
      window.removeEventListener('click', tryPlay, true)
      window.removeEventListener('touchstart', tryPlay, true)
      window.removeEventListener('keydown', tryPlay, true)
    }

    const tryPlay = () => {
      if (!audio.paused) {
        setIsPlaying(true)
        removeUnlockListeners()
        return
      }
      audio
        .play()
        .then(() => {
          setIsPlaying(true)
          removeUnlockListeners()
        })
        .catch(() => {
          // Waiting for browser user activation gesture if autoplay is restricted
        })
    }

    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('canplaythrough', tryPlay)
    audio.addEventListener('ended', onEnded)

    window.addEventListener('pointerdown', tryPlay, { capture: true, passive: true })
    window.addEventListener('click', tryPlay, { capture: true, passive: true })
    window.addEventListener('touchstart', tryPlay, { capture: true, passive: true })
    window.addEventListener('keydown', tryPlay, { capture: true, passive: true })

    // Attempt immediate playback as soon as the site loads
    tryPlay()

    return () => {
      removeUnlockListeners()
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('canplaythrough', tryPlay)
      audio.removeEventListener('ended', onEnded)
      audio.pause()
      audioRef.current = null
    }
  }, [])

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <AudioContext.Provider
      value={{
        isPlaying,
        currentTime,
        duration,
        progress,
      }}
    >
      {children}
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
