import React, { useState } from 'react'
import type { MemoryPhoto } from '@/data/types'
import { AlertTriangle, Eye, Sparkles } from 'lucide-react'

export type MemoryWallVariant = 'standard' | 'featured' | 'polaroid'

interface MemoryWallItemProps {
  photo: MemoryPhoto
  variant?: MemoryWallVariant
  rotationDeg?: number
  onClick: () => void
}

export const MemoryWallItem: React.FC<MemoryWallItemProps> = ({
  photo,
  variant = 'standard',
  rotationDeg = 0,
  onClick,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(photo.isEmpty)

  // Use fast thumbnail if available, otherwise original src
  const displaySrc = photo.thumbnail ? encodeURI(photo.thumbnail) : encodeURI(photo.src)

  // POLAROID STYLE VARIANT
  if (variant === 'polaroid') {
    return (
      <div
        onClick={onClick}
        style={{ transform: `rotate(${rotationDeg}deg)` }}
        className="group relative bg-[#F4F1EA] text-[#08090B] p-3 pb-6 rounded-sm shadow-xl hover:shadow-2xl hover:scale-[1.03] transition-all duration-300 cursor-pointer overflow-hidden mb-6 break-inside-avoid border border-white/20 select-none"
      >
        {/* Subtle Masking Tape Decal at Top */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-[#C5BDAE]/40 backdrop-blur-sm -rotate-2 z-20 pointer-events-none border border-black/5" />

        {/* Polaroid Photo Bed */}
        <div className="relative aspect-[4/5] sm:aspect-[1/1] w-full bg-[#111317] overflow-hidden">
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-[#111317] animate-pulse flex items-center justify-center">
              <span className="text-[10px] font-mono text-[#93969B]">Loading...</span>
            </div>
          )}

          {imageError ? (
            <div className="absolute inset-0 bg-[#111317] flex flex-col items-center justify-center p-3 text-center text-[#F4F1EA]">
              <AlertTriangle className="w-5 h-5 text-[#C5BDAE] mb-1" />
              <span className="text-[10px] font-mono">0-Byte File</span>
            </div>
          ) : (
            <img
              src={displaySrc}
              alt={photo.filename}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 filter contrast-[1.05] brightness-[0.98] ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          <div className="absolute inset-0 bg-radial-gradient opacity-30 pointer-events-none" />
        </div>

        {/* Polaroid Handwritten-Style Caption Space */}
        <div className="pt-3 px-1 flex items-baseline justify-between text-[#08090B]">
          <span className="font-editorial italic text-xs truncate max-w-[170px]" title={photo.caption || photo.filename}>
            {photo.caption || photo.filename}
          </span>
          <span className="font-mono text-[9px] tracking-wider text-[#08090B]/60 uppercase font-bold shrink-0">
            #{photo.order ?? photo.id}
          </span>
        </div>
      </div>
    )
  }

  // FEATURED LARGE VARIANT
  if (variant === 'featured') {
    return (
      <div
        onClick={onClick}
        className="group relative bg-[#08090B] border border-[#C5BDAE]/40 hover:border-[#C5BDAE] transition-all duration-300 cursor-pointer overflow-hidden mb-6 break-inside-avoid select-none"
      >
        <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-[#111317] overflow-hidden">
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-[#111317] animate-pulse" />
          )}

          {imageError ? (
            <div className="absolute inset-0 bg-[#111317] flex items-center justify-center text-xs font-mono text-[#93969B]">
              [FRAME EMPTY]
            </div>
          ) : (
            <img
              src={displaySrc}
              alt={photo.filename}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] filter contrast-[1.04] ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {/* Vignette & Overlays */}
          <div className="absolute inset-0 vignette-cinematic opacity-60 pointer-events-none group-hover:opacity-40 transition-opacity" />

          {/* Featured Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#08090B]/85 backdrop-blur-md border border-[#C5BDAE]/40 text-[#C5BDAE] text-[10px] font-mono tracking-widest uppercase">
            <Sparkles className="w-3 h-3 text-[#C5BDAE]" />
            FEATURED ARCHIVE
          </div>
        </div>

        {/* Caption Bar */}
        <div className="p-3.5 sm:p-4 bg-[#08090B] border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#93969B]">
          <div className="flex items-center gap-2">
            <span className="text-[#C5BDAE] font-semibold">FIG. {photo.order ?? photo.id}</span>
            <span className="text-white/20">•</span>
            <span className="text-[#F4F1EA] font-sans truncate max-w-[200px]" title={photo.filename}>
              {photo.filename}
            </span>
          </div>
          <span className="text-[11px] text-[#C5BDAE]">
            {photo.width && photo.height ? `${photo.width}×${photo.height}` : photo.fileFormat}
          </span>
        </div>
      </div>
    )
  }

  // STANDARD EDITORIAL MASONRY VARIANT
  const isPortrait = photo.orientation === 'portrait'
  const aspectClass = isPortrait ? 'aspect-[3/4] sm:aspect-[4/5]' : 'aspect-[4/3] sm:aspect-[3/2]'

  return (
    <div
      onClick={onClick}
      className="group relative bg-[#08090B] border border-white/[0.12] hover:border-white/30 transition-all duration-300 cursor-pointer overflow-hidden mb-6 break-inside-avoid select-none"
    >
      <div className={`relative ${aspectClass} w-full bg-[#111317] overflow-hidden`}>
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-[#111317] animate-pulse" />
        )}

        {imageError ? (
          <div className="absolute inset-0 bg-[#111317] flex flex-col items-center justify-center p-3 text-center text-xs font-mono text-[#93969B]">
            <AlertTriangle className="w-5 h-5 text-amber-500/80 mb-1" />
            <span>0-Byte File</span>
          </div>
        ) : (
          <img
            src={displaySrc}
            alt={photo.filename}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 filter contrast-[1.03] ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Subtle Vignette */}
        <div className="absolute inset-0 bg-radial-gradient opacity-30 pointer-events-none group-hover:opacity-10 transition-opacity" />

        {/* Order Tag */}
        <div className="absolute top-2 left-2 pointer-events-none">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#08090B]/85 backdrop-blur-md text-[#C5BDAE] border border-white/10">
            #{photo.order ?? photo.id}
          </span>
        </div>

        {/* Quick View Hover Icon */}
        <div className="absolute bottom-2 right-2 p-1.5 rounded-full bg-[#08090B]/80 text-[#F4F1EA] opacity-0 group-hover:opacity-100 transition-opacity">
          <Eye className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-2.5 bg-[#08090B] border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-[#93969B]">
        <span className="truncate max-w-[150px] font-sans text-[#F4F1EA]/85" title={photo.filename}>
          {photo.filename}
        </span>
        <span className="text-[10px] text-[#C5BDAE] shrink-0">
          {photo.width && photo.height ? `${photo.width}×${photo.height}` : photo.fileSizeFormatted}
        </span>
      </div>
    </div>
  )
}
