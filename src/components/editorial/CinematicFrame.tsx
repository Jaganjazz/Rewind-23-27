import React, { useState } from 'react'
import { cn } from '@/utils/cn'
import { FigureCaption } from './Typography'

interface CinematicFrameProps {
  src: string
  thumbnail?: string | null
  alt?: string
  aspectRatio?: '16/9' | '4/3' | '3/2' | '4/5' | 'auto' | string
  figNumber?: string | number
  caption?: string
  meta?: string
  priority?: boolean
  className?: string
  onClick?: () => void
}

export const CinematicFrame: React.FC<CinematicFrameProps> = ({
  src,
  thumbnail,
  alt = 'Cinematic memory',
  aspectRatio = '16/9',
  figNumber,
  caption,
  meta,
  className,
  onClick,
}) => {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  const aspectClass = {
    '16/9': 'aspect-[16/9]',
    '4/3': 'aspect-[4/3]',
    '3/2': 'aspect-[3/2]',
    '4/5': 'aspect-[4/5]',
    'auto': 'aspect-auto',
  }[aspectRatio] || `aspect-[${aspectRatio}]`

  const imageSrc = thumbnail || src

  return (
    <figure
      onClick={onClick}
      className={cn(
        'group relative flex flex-col bg-[#08090B] border border-white/[0.12] transition-colors',
        onClick && 'cursor-pointer hover:border-[#C5BDAE]/40',
        className
      )}
    >
      {/* Frame Container */}
      <div className={cn('relative w-full overflow-hidden bg-[#111317]', aspectClass)}>
        {/* Loading state skeleton */}
        {!loaded && !error && (
          <div className="absolute inset-0 bg-[#111317] animate-pulse" />
        )}

        {/* Photography */}
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs font-mono text-[#93969B]">
            <span>[FRAME UNAVAILABLE]</span>
          </div>
        ) : (
          <img
            src={encodeURI(imageSrc)}
            alt={alt}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
            className={cn(
              'w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.02] filter contrast-[1.03]',
              loaded ? 'opacity-100' : 'opacity-0'
            )}
          />
        )}

        {/* Subtle Vignette & Dark Overlays */}
        <div className="absolute inset-0 pointer-events-none vignette-cinematic opacity-60 transition-opacity group-hover:opacity-40" />
        <div className="absolute inset-0 pointer-events-none film-tint" />
      </div>

      {/* Editorial Caption Bar */}
      {(figNumber !== undefined || caption || meta) && (
        <div className="p-3 sm:p-4 bg-[#08090B] border-t border-white/[0.08]">
          <FigureCaption
            figNumber={figNumber ?? '01'}
            caption={caption}
            meta={meta}
          />
        </div>
      )}
    </figure>
  )
}
