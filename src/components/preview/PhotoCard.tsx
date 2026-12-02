import React, { useState } from 'react'
import type { MemoryPhoto } from '@/data/types'
import { AlertCircle, Maximize2 } from 'lucide-react'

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

  const aspectRatioStyle = naturalDimensions
    ? `${naturalDimensions.width} / ${naturalDimensions.height}`
    : photo.aspectRatio
      ? `${photo.aspectRatio}`
      : '4 / 3'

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
      aria-label={photo.category ? `${photo.category} image ${index + 1}` : `Image ${index + 1}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpenModal(photo)
        }
      }}
      style={{ aspectRatio: aspectRatioStyle }}
      className={`group relative w-full rounded-[14px] overflow-hidden bg-[#111317] transition-all duration-300 ease-out cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#C5BDAE] shadow-[0_14px_34px_rgba(0,0,0,0.75)] ${
        isSelected
          ? 'ring-2 ring-[#C5BDAE]'
          : 'ring-1 ring-white/[0.08] hover:ring-white/30'
      }`}
    >
      {/* Loading Shimmer */}
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 bg-[#111317] animate-pulse" />
      )}

      {/* Broken / Empty State */}
      {imageError ? (
        <div className="absolute inset-0 bg-[#111317] flex flex-col items-center justify-center p-5 text-center">
          <AlertCircle className="w-5 h-5 text-[#C5BDAE]/75 mb-2" />
          <p className="text-xs font-medium text-[#F4F1EA]/90">
            {photo.isEmpty ? 'Empty Asset' : 'Frame Unreadable'}
          </p>
        </div>
      ) : (
        <img
          src={displaySrc}
          alt={photo.caption || photo.category || `Image ${index + 1}`}
          loading="lazy"
          onLoad={handleImageLoad}
          onError={() => setImageError(true)}
          className={`w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.025] ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Top-Left Frosted Glass Badge (Dribbble Masonry Style) */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2 pointer-events-none">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/20 backdrop-blur-md border border-white/25 text-[10px] font-medium tracking-[0.08em] uppercase text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)] shadow-sm">
          IMAGE - {index + 1}
        </span>
      </div>

      {/* Optional Multi-Select Checkbox */}
      {onToggleSelect && (
        <div
          onClick={(e) => onToggleSelect(photo, e)}
          className="absolute top-3 right-3 z-30 p-1 rounded bg-black/60 backdrop-blur-md cursor-pointer hover:bg-black transition-colors"
          title="Select frame"
        >
          <div
            className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center transition-all ${
              isSelected
                ? 'bg-[#C5BDAE] border-[#C5BDAE] text-black font-bold text-[9px]'
                : 'border-white/40 hover:border-white bg-black/30'
            }`}
          >
            {isSelected && '✓'}
          </div>
        </div>
      )}

      {/* Subtle Hover Bar */}
      <div className="absolute inset-x-0 bottom-0 p-3.5 z-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#F4F1EA] truncate">
            {photo.category || 'Memory Frame'}
          </p>
          {dimensionsLabel && (
            <p className="text-[10px] text-[#C5BDAE] mt-0.5">{dimensionsLabel}</p>
          )}
        </div>
        <span className="p-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white shrink-0">
          <Maximize2 className="w-3 h-3" />
        </span>
      </div>
    </div>
  )
}
