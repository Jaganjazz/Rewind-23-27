import React from 'react'
import { useAudio } from '@/context/AudioContext'
import { Disc3 } from 'lucide-react'

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds === 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

export const AudioPlayerWidget: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className = '',
}) => {
  const { isPlaying, currentTime, duration, progress } = useAudio()

  if (compact) {
    return null
  }

  return (
    <div
      className={`p-4 sm:p-5 rounded-lg border border-white/[0.12] bg-[#111317]/80 backdrop-blur-md text-xs font-mono text-[#93969B] select-none ${className}`}
    >
      {/* Track Label & Vinyl Icon */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Disc3
            className={`w-4 h-4 text-[#C5BDAE] ${
              isPlaying ? 'animate-spin [animation-duration:4s]' : ''
            }`}
          />
          <span className="text-[11px] font-sans tracking-[0.2em] text-[#F4F1EA] uppercase font-medium">
            NANBAN — THE FRIENDSHIP THEME
          </span>
        </div>
        <span className="text-[10px] text-[#C5BDAE] font-mono tracking-widest uppercase">
          SOUNDTRACK
        </span>
      </div>

      {/* Progress Bar & Timestamps */}
      <div className="space-y-1.5">
        <div className="relative w-full h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#C5BDAE] transition-[width] duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-[#93969B]">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  )
}
