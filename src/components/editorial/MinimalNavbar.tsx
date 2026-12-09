import React from 'react'
import { cn } from '@/utils/cn'

interface MinimalNavbarProps {
  currentChapter?: string
  totalPhotos?: number
  activeView?: 'story' | 'archive'
  onViewChange?: (view: 'story' | 'archive') => void
  className?: string
}

export const MinimalNavbar: React.FC<MinimalNavbarProps> = ({
  activeView = 'story',
  onViewChange,
  className,
}) => {
  return (
    <nav
      className={cn(
        'w-full bg-[#08090B]/90 backdrop-blur-md border-b border-white/[0.08] z-40 transition-colors',
        className
      )}
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 h-16 sm:h-20 flex items-center justify-between">
        {/* Left: Main Title */}
        <span className="font-editorial text-lg sm:text-xl tracking-[0.2em] text-[#F4F1EA] uppercase font-light">
          THE REWIND
        </span>

        {/* Right: Minimal View Navigation */}
        <div className="flex items-center gap-3 text-xs font-sans tracking-[0.22em] uppercase">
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
        </div>
      </div>
    </nav>
  )
}
