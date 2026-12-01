import React, { createContext, useContext, useEffect, useRef, useState } from 'react'

interface AudioContextType {
  isPlaying: boolean
  isMuted: boolean
  volume: number
  currentTime: number
  duration: number
  progress: number
  togglePlay: () => void
  toggleMute: () => void
  setVolume: (vol: number) => void
  seek: (seconds: number) => void
}

const AudioContext = createContext<AudioContextType | null>(null)

export const AUDIO_TRACK_SRC = '/audio/nanban-audio.mp3'

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolumeState] = useState(0.75)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const audio = new Audio(AUDIO_TRACK_SRC)
    audio.loop = true
    audio.volume = 0.75
    audioRef.current = audio

    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0)
    }

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0)
    }

    const onEnded = () => {
      setIsPlaying(false)
    }

    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('ended', onEnded)
      audio.pause()
      audioRef.current = null
    }
  }, [])

  const togglePlay = () => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true)
      }).catch((e) => {
        console.warn('Audio play request blocked or postponed:', e)
      })
    }
  }

  const toggleMute = () => {
    if (!audioRef.current) return
    const nextMuted = !isMuted
    audioRef.current.muted = nextMuted
    setIsMuted(nextMuted)
  }

  const setVolume = (val: number) => {
    if (!audioRef.current) return
    const clamped = Math.max(0, Math.min(1, val))
    audioRef.current.volume = clamped
    setVolumeState(clamped)
    if (clamped === 0) {
      setIsMuted(true)
    } else if (isMuted) {
      setIsMuted(false)
      audioRef.current.muted = false
    }
  }

  const seek = (timeInSeconds: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = timeInSeconds
    setCurrentTime(timeInSeconds)
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <AudioContext.Provider
      value={{
        isPlaying,
        isMuted,
        volume,
        currentTime,
        duration,
        progress,
        togglePlay,
        toggleMute,
        setVolume,
        seek,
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
