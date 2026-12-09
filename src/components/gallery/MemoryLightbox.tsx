import React, { useEffect, useState, useRef } from 'react'
import type { MemoryPhoto } from '@/data/types'
import { X, ChevronLeft, ChevronRight, Download, Tag } from 'lucide-react'

interface MemoryLightboxProps {
  photo: MemoryPhoto | null
  allPhotos: MemoryPhoto[]
  onClose: () => void
  onNavigate: (newIndex: number) => void
}

export const MemoryLightbox: React.FC<MemoryLightboxProps> = ({
  photo,
  allPhotos,
  onClose,
  onNavigate,
}) => {
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const [isFullResLoaded, setIsFullResLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  const currentIndex = photo ? allPhotos.findIndex((p) => p.id === photo.id) : -1
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex >= 0 && currentIndex < allPhotos.length - 1

  // Reset full-res loading state when photo changes
  useEffect(() => {
    setIsFullResLoaded(false)
  }, [photo?.id])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && hasPrev) onNavigate(currentIndex - 1)
      if (e.key === 'ArrowRight' && hasNext) onNavigate(currentIndex + 1)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentIndex, hasPrev, hasNext, onClose, onNavigate])

  // Lock background body scroll while lightbox is open
  useEffect(() => {
    if (photo) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [photo])

  if (!photo) return null

  // Mobile Touch Swipe Handlers (Min distance 50px)
  const minSwipeDistance = 50

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe && hasNext) {
      onNavigate(currentIndex + 1)
    } else if (isRightSwipe && hasPrev) {
      onNavigate(currentIndex - 1)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090B]/95 backdrop-blur-2xl select-none animate-in fade-in duration-200"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar: Counter & Controls */}
      <div className="absolute top-0 inset-x-0 h-16 sm:h-20 px-6 sm:px-10 flex items-center justify-between z-30 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <span className="font-mono text-xs text-[#93969B]">
            {currentIndex + 1} / {allPhotos.length}
          </span>
        </div>

        <div className="flex items-center gap-3 pointer-events-auto">
          <a
            href={photo.src}
            download={photo.filename}
            onClick={(e) => e.stopPropagation()}
            className="p-2 rounded-full border border-white/10 bg-[#111317]/80 hover:bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] transition-colors"
            title="Download full resolution photograph"
          >
            <Download className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full border border-white/10 bg-[#111317]/80 hover:bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] transition-colors cursor-pointer"
            title="Close (Escape)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation Arrows */}
      {hasPrev && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onNavigate(currentIndex - 1)
          }}
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full border border-white/10 bg-[#111317]/70 hover:bg-[#111317] text-[#F4F1EA] transition-all hover:scale-105 cursor-pointer shadow-xl hidden sm:flex items-center justify-center"
          title="Previous (Left Arrow)"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {hasNext && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onNavigate(currentIndex + 1)
          }}
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full border border-white/10 bg-[#111317]/70 hover:bg-[#111317] text-[#F4F1EA] transition-all hover:scale-105 cursor-pointer shadow-xl hidden sm:flex items-center justify-center"
          title="Next (Right Arrow)"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Center Image Container — Preserves Original Aspect Ratio Without Cropping */}
      <div
        className="relative max-w-[92vw] max-h-[82vh] flex items-center justify-center p-2 sm:p-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Placeholder thumbnail behind full-res for instant progressive rendering */}
        {photo.thumbnail && !isFullResLoaded && (
          <img
            src={encodeURI(photo.thumbnail)}
            alt=""
            aria-hidden="true"
            className="max-w-[90vw] max-h-[80vh] w-auto h-auto object-contain filter blur-sm scale-95 opacity-50"
          />
        )}

        {/* Full-Resolution Original Image */}
        <img
          ref={imgRef}
          src={encodeURI(photo.src)}
          alt={photo.filename}
          onLoad={() => setIsFullResLoaded(true)}
          className={`max-w-[90vw] max-h-[80vh] w-auto h-auto object-contain transition-opacity duration-500 rounded-sm shadow-2xl ${
            isFullResLoaded ? 'opacity-100' : 'opacity-0 absolute'
          }`}
        />
      </div>

      {/* Minimal Category Pill at Bottom */}
      {photo.category && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-5 inset-x-0 flex justify-center px-6 z-30 pointer-events-none"
        >
          <span className="pointer-events-auto inline-flex items-center gap-1.5 text-[11px] font-mono text-[#C5BDAE] px-3 py-1 rounded-full bg-[#08090B]/80 backdrop-blur-md border border-white/10">
            <Tag className="w-3 h-3" />
            {photo.category}
          </span>
        </div>
      )}
    </div>
  )
}
