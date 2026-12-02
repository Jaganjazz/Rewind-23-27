import React, { useState } from 'react'
import type { MemoryPhoto } from '@/data/types'
import { AlertTriangle, Maximize2 } from 'lucide-react'

export type MemoryWallVariant = 'standard' | 'featured' | 'polaroid'

interface MemoryWallItemProps {
  photo: MemoryPhoto
  displayIndex?: number
  variant?: MemoryWallVariant
  rotationDeg?: number
  onClick: () => void
}

export const MemoryWallItem: React.FC<MemoryWallItemProps> = ({
  photo,
  displayIndex,
  onClick,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(photo.isEmpty)
  const [naturalRatio, setNaturalRatio] = useState<number | null>(
    photo.aspectRatio && photo.aspectRatio > 0
      ? photo.aspectRatio
      : photo.width && photo.height
        ? photo.width / photo.height
        : null
  )

  // Use fast thumbnail if available, otherwise original src
  const displaySrc = photo.thumbnail ? encodeURI(photo.thumbnail) : encodeURI(photo.src)

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setImageLoaded(true)
    const img = e.currentTarget
    if (!naturalRatio && img.naturalWidth && img.naturalHeight) {
      setNaturalRatio(img.naturalWidth / img.naturalHeight)
    }
  }

  const labelIndex = displayIndex ?? photo.order ?? photo.id

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={photo.category ? `${photo.category} memory ${labelIndex}` : `Memory ${labelIndex}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      }}
      style={naturalRatio ? { aspectRatio: String(naturalRatio) } : { aspectRatio: '4 / 3' }}
      className="group relative w-full rounded-[14px] overflow-hidden bg-[#111317] ring-1 ring-white/[0.08] hover:ring-white/30 shadow-[0_14px_34px_rgba(0,0,0,0.75)] transition-all duration-300 ease-out cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#C5BDAE]"
    >
      {/* Loading skeleton */}
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 bg-[#111317] animate-pulse" />
      )}

      {/* Broken / Empty fallback */}
      {imageError ? (
        <div className="absolute inset-0 bg-[#111317] flex flex-col items-center justify-center p-4 text-center text-xs text-[#93969B]">
          <AlertTriangle className="w-5 h-5 text-[#C5BDAE]/80 mb-1.5" />
          <span>Frame unavailable</span>
        </div>
      ) : (
        <img
          src={displaySrc}
          alt={photo.caption || photo.category || `Memory ${labelIndex}`}
          loading="lazy"
          onLoad={handleLoad}
          onError={() => setImageError(true)}
          className={`w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.025] ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Top-Left Frosted Glass Badge (Dribbble Masonry Style) */}
      <div className="absolute top-3 left-3 z-10 pointer-events-none">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/20 backdrop-blur-md border border-white/25 text-[10px] font-medium tracking-[0.08em] uppercase text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)] shadow-sm">
          IMAGE - {labelIndex}
        </span>
      </div>

      {/* Subtle Hover Overlay */}
      <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-end justify-between gap-2">
        <span className="text-xs font-medium text-[#F4F1EA] truncate">
          {photo.category || 'Friendship Memory'}
        </span>
        <span className="p-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white shrink-0">
          <Maximize2 className="w-3 h-3" />
        </span>
      </div>
    </div>
  )
}
