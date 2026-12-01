import React, { useState } from 'react'
import type { MemoryPhoto } from '@/data/types'
import { AlertCircle, Maximize2, Tag, Film } from 'lucide-react'

interface PhotoCardProps {
  photo: MemoryPhoto
  index?: number
  isSelected?: boolean
  onToggleSelect?: (photo: MemoryPhoto, e: React.MouseEvent) => void
  onOpenModal: (photo: MemoryPhoto) => void
}

export const PhotoCard: React.FC<PhotoCardProps> = ({
  photo,
  index = 0,
  isSelected = false,
  onToggleSelect,
  onOpenModal,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(photo.isEmpty)
  const [naturalDimensions, setNaturalDimensions] = useState<{ width: number; height: number } | null>(
    photo.width && photo.height ? { width: photo.width, height: photo.height } : null
  )

  // Use thumbnail when available for faster progressive loading, otherwise full src
  const displaySrc = photo.thumbnail ? encodeURI(photo.thumbnail) : encodeURI(photo.src)

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setImageLoaded(true)
    const target = e.currentTarget
    if (!naturalDimensions && target.naturalWidth && target.naturalHeight) {
      setNaturalDimensions({
        width: target.naturalWidth,
        height: target.naturalHeight,
      })
    }
  }

  // Determine computed aspect ratio style to prevent facial cropping
  const aspectRatioStyle = naturalDimensions
    ? `${naturalDimensions.width} / ${naturalDimensions.height}`
    : photo.aspectRatio
      ? `${photo.aspectRatio}`
      : undefined

  // Dimensions string representation
  const dimensionsLabel = naturalDimensions
    ? `${naturalDimensions.width} × ${naturalDimensions.height}`
    : photo.width && photo.height
      ? `${photo.width} × ${photo.height}`
      : null

  return (
    <div
      onClick={() => onOpenModal(photo)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpenModal(photo)
        }
      }}
      style={{
        animationDelay: `${Math.min(index * 35, 600)}ms`,
      }}
      className={`group relative flex flex-col rounded-lg overflow-hidden bg-[#101216] border transition-all duration-400 ease-out cursor-pointer text-left select-none outline-none focus-visible:ring-2 focus-visible:ring-[#C5BDAE] animate-cinematic-reveal break-inside-avoid mb-4 sm:mb-5 ${
        isSelected
          ? 'border-[#C5BDAE] ring-1 ring-[#C5BDAE]/50 shadow-2xl shadow-black/80'
          : 'border-white/10 hover:border-[#C5BDAE]/40 hover:shadow-2xl hover:shadow-black/70'
      }`}
    >
      {/* Photo Frame Container — Preserves original aspect ratio without facial cropping */}
      <div
        className="relative w-full overflow-hidden bg-[#08090B] flex items-center justify-center min-h-[160px]"
        style={aspectRatioStyle ? { aspectRatio: aspectRatioStyle } : { minHeight: '220px' }}
      >
        {/* Loading Shimmer Placeholder */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#101216] via-[#171A20] to-[#101216] animate-pulse flex flex-col items-center justify-center p-4">
            <Film className="w-5 h-5 text-[#92969B]/40 mb-2 animate-spin-slow" />
            <span className="text-[10px] font-mono tracking-widest text-[#92969B]/60 uppercase">
              Rendering Frame
            </span>
          </div>
        )}

        {/* Broken / Empty State (Graceful Film Slate Display) */}
        {imageError ? (
          <div className="w-full aspect-[4/3] min-h-[190px] bg-[#101216] flex flex-col items-center justify-center p-6 text-center border-dashed border border-white/5">
            <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center mb-2.5">
              <AlertCircle className="w-5 h-5 text-[#C5BDAE]/70" />
            </div>
            <p className="text-xs font-mono font-medium text-[#F4F1EA]/90 tracking-wide">
              {photo.isEmpty ? '0 B • Raw Empty Asset' : 'Frame Asset Unreadable'}
            </p>
            <p className="text-[10px] font-sans text-[#92969B] mt-1 max-w-[200px]">
              Original filename preserved in archive registry
            </p>
          </div>
        ) : (
          <img
            src={displaySrc}
            alt={photo.filename}
            loading="lazy"
            onLoad={handleImageLoad}
            onError={() => setImageError(true)}
            className={`w-full h-auto max-h-[85vh] object-contain transition-transform duration-500 ease-out group-hover:scale-[1.025] filter contrast-[1.02] ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Subtle Cinematic Vignette on Photography */}
        <div className="absolute inset-0 pointer-events-none vignette-cinematic opacity-40 transition-opacity duration-300 group-hover:opacity-20" />

        {/* Top Badges Bar: Frame Number, Format, Category (Visible / Enhanced on Hover) */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none z-20 transition-opacity duration-300">
          {/* Frame Index / Order */}
          <span className="px-2 py-0.5 rounded bg-[#08090B]/80 backdrop-blur-md text-[10px] font-mono tracking-widest text-[#C5BDAE] border border-white/10 font-semibold shadow-sm">
            #{String(photo.order ?? index + 1).padStart(3, '0')}
          </span>

          {/* Right Badges: Dimensions & Category reveal on hover */}
          <div className="flex items-center gap-1.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
            {dimensionsLabel && (
              <span className="px-1.5 py-0.5 rounded bg-[#08090B]/85 backdrop-blur-md text-[9.5px] font-mono text-[#F4F1EA]/90 border border-white/10 shadow-sm">
                {dimensionsLabel}
              </span>
            )}
            {photo.category && (
              <span className="hidden md:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#08090B]/85 backdrop-blur-md text-[9.5px] font-sans text-[#C5BDAE] border border-white/10 shadow-sm">
                <Tag className="w-2.5 h-2.5" />
                <span className="truncate max-w-[80px]">{photo.category}</span>
              </span>
            )}
            <div className="p-1 rounded bg-[#08090B]/85 backdrop-blur-md text-[#F4F1EA] border border-white/10 shadow-sm">
              <Maximize2 className="w-3 h-3 text-[#C5BDAE]" />
            </div>
          </div>
        </div>

        {/* Optional Multi-Select Checkbox for Archive Management */}
        {onToggleSelect && (
          <div
            onClick={(e) => onToggleSelect(photo, e)}
            className="absolute top-2.5 left-2.5 z-30 p-1 rounded bg-black/80 backdrop-blur-md cursor-pointer hover:bg-black transition-colors"
            title="Select frame"
          >
            <div
              className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center transition-all ${
                isSelected
                  ? 'bg-[#C5BDAE] border-[#C5BDAE] text-black font-bold text-[9px]'
                  : 'border-white/30 hover:border-white/70 bg-black/40'
              }`}
            >
              {isSelected && '✓'}
            </div>
          </div>
        )}

        {/* MANDATORY: EXACT ORIGINAL FILENAME DISPLAYED DIRECTLY ON THE IMAGE */}
        <div className="absolute bottom-0 inset-x-0 z-20 pointer-events-auto bg-gradient-to-t from-[#08090B]/95 via-[#08090B]/70 to-transparent pt-8 pb-3 px-3.5 flex flex-col justify-end">
          <div className="flex items-baseline justify-between gap-2">
            <p
              title={photo.filename}
              className="font-mono text-[11px] sm:text-xs text-[#F4F1EA] group-hover:text-white font-medium tracking-wider break-all line-clamp-2 transition-colors duration-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
            >
              {photo.filename}
            </p>
          </div>

          {/* Sub-meta details visible on hover or mobile tap */}
          <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-[#92969B] opacity-75 group-hover:opacity-100 transition-opacity">
            <span className="uppercase text-[9px] tracking-widest text-[#C5BDAE]/90">
              {photo.fileFormat || 'JPEG'}
            </span>
            <span>•</span>
            <span>{photo.fileSizeFormatted}</span>
            {photo.orientation && (
              <>
                <span>•</span>
                <span className="capitalize">{photo.orientation}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
