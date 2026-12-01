import React from 'react'
import { useAudio } from '@/context/AudioContext'
import { Play, Pause, Volume2, VolumeX, Volume1, Disc3 } from 'lucide-react'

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
  const {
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
  } = useAudio()

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextPercent = parseFloat(e.target.value)
    if (duration > 0) {
      seek((nextPercent / 100) * duration)
    }
  }

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <button
          type="button"
          onClick={togglePlay}
          className="p-1.5 rounded-full border border-white/10 bg-[#111317] hover:bg-white/10 text-[#C5BDAE] hover:text-[#F4F1EA] transition-colors cursor-pointer"
          title={isPlaying ? 'Pause soundtrack' : 'Play soundtrack'}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          className="p-1.5 rounded-full text-[#93969B] hover:text-[#F4F1EA] transition-colors cursor-pointer"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    )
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
          {isPlaying ? 'PLAYING' : 'PAUSED'}
        </span>
      </div>

      {/* Progress Bar & Timestamps */}
      <div className="space-y-1 mb-4">
        <div className="relative w-full flex items-center">
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={handleSeekChange}
            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#C5BDAE]"
          />
        </div>
        <div className="flex justify-between text-[10px] text-[#93969B]">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls: Play/Pause, Volume */}
      <div className="flex items-center justify-between pt-1 border-t border-white/[0.08]">
        {/* Play Button */}
        <button
          type="button"
          onClick={togglePlay}
          className="flex items-center gap-2 px-3 py-1.5 rounded border border-[#C5BDAE]/40 hover:border-[#C5BDAE] bg-[#08090B] text-[#F4F1EA] text-[11px] font-sans tracking-widest uppercase font-semibold transition-all hover:scale-[1.02] cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause Track</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Soundtrack</span>
            </>
          )}
        </button>

        {/* Volume Slider & Mute Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            className="text-[#93969B] hover:text-[#F4F1EA] transition-colors cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : volume < 0.5 ? (
              <Volume1 className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#C5BDAE]" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-16 sm:w-20 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#C5BDAE]"
            title="Volume"
          />
        </div>
      </div>
    </div>
  )
}
