import React from 'react'
import { cn } from '@/utils/cn'
import { AudioPlayerWidget } from '@/components/audio/AudioPlayerWidget'

interface MinimalNavbarProps {
  currentChapter?: string
  totalPhotos?: number
  activeView?: 'story' | 'archive'
  onViewChange?: (view: 'story' | 'archive') => void
  className?: string
}

export const MinimalNavbar: React.FC<MinimalNavbarProps> = ({
  currentChapter,
  totalPhotos = 102,
  activeView = 'story',
  onViewChange,
  className,
}) => {
  return (
    <nav
      className={cn(
        'w-full bg-[#08090B]/90 backdrop-blur-md border-b border-white/[0.12] z-40 transition-colors',
        className
      )}
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 h-16 sm:h-20 flex items-center justify-between">
        {/* Left: Monogram / Title */}
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="font-editorial text-lg sm:text-xl tracking-[0.18em] text-[#F4F1EA] uppercase font-light">
              THE REWIND
            </span>
            <span className="text-[9px] font-sans tracking-[0.3em] uppercase text-[#93969B] -mt-0.5">
              4 Years, One Story
            </span>
          </div>
        </div>

        {/* Center: Chapter / Context indicator */}
        <div className="hidden md:flex items-center gap-6">
          <span className="text-[10.5px] font-sans tracking-[0.28em] uppercase text-[#93969B]">
            {currentChapter ? currentChapter : 'A Cinematic Friendship Archive'}
          </span>
          <span className="w-1 h-1 rounded-full bg-[#C5BDAE]/40" />
          <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#C5BDAE]">
            {totalPhotos} FRAMES
          </span>
        </div>

        {/* Right: Audio Toggle & Minimal View Navigation */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs font-sans tracking-[0.22em] uppercase">
          {/* Global Soundtrack Player Widget */}
          <AudioPlayerWidget compact />

          {onViewChange && (
            <div className="flex items-center p-0.5 rounded border border-white/[0.12] bg-[#111317]">
              <button
                type="button"
                onClick={() => onViewChange('story')}
                className={cn(
                  'px-3 py-1 text-[10px] rounded transition-colors cursor-pointer',
                  activeView === 'story'
                    ? 'bg-[#C5BDAE]/20 text-[#F4F1EA] font-medium'
                    : 'text-[#93969B] hover:text-[#F4F1EA]'
                )}
              >
                Editorial
              </button>
              <button
                type="button"
                onClick={() => onViewChange('archive')}
                className={cn(
                  'px-3 py-1 text-[10px] rounded transition-colors cursor-pointer',
                  activeView === 'archive'
                    ? 'bg-[#C5BDAE]/20 text-[#F4F1EA] font-medium'
                    : 'text-[#93969B] hover:text-[#F4F1EA]'
                )}
              >
                Archive
              </button>
            </div>
          )}

          <span className="text-[10px] font-mono text-[#93969B]/70 tracking-[0.2em] hidden sm:inline">
            2023 — 2027
          </span>
        </div>
      </div>
    </nav>
  )
}
