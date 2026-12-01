import React, { useState, useEffect } from 'react'
import type { MemoryPhoto, Chapter } from '@/data/types'
import { PHOTO_CATEGORIES } from '@/data/types'
import { extractDateFromPhoto } from '@/utils/photoUtils'
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Sliders, 
  Check, 
  Copy, 
  AlertCircle, 
  Calendar, 
  Tag
} from 'lucide-react'

interface PhotoModalProps {
  photo: MemoryPhoto | null
  chapters?: Chapter[]
  totalCount?: number
  currentIndex?: number
  onClose: () => void
  onUpdatePhoto: (updated: MemoryPhoto) => void
  onNavigate?: (direction: 'next' | 'prev') => void
  hasPrev?: boolean
  hasNext?: boolean
}

export const PhotoModal: React.FC<PhotoModalProps> = ({
  photo,
  chapters = [],
  totalCount = 102,
  currentIndex = 0,
  onClose,
  onUpdatePhoto,
  onNavigate,
  hasPrev = false,
  hasNext = false,
}) => {
  const [showInspector, setShowInspector] = useState(false)
  const [copiedFilename, setCopiedFilename] = useState(false)
  const [isFullResLoaded, setIsFullResLoaded] = useState(false)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)

  // Local metadata form state with render-time sync on photo change
  const [prevPhotoId, setPrevPhotoId] = useState<string | null>(photo?.id ?? null)
  const [category, setCategory] = useState<string>(photo?.category || '')
  const [chapter, setChapter] = useState<string>(photo?.chapter || 'unassigned')
  const [caption, setCaption] = useState<string>(photo?.caption || '')
  const [order, setOrder] = useState<number>(photo?.order ?? 1)
  const [saveSuccess, setSaveSuccess] = useState(false)

  if (photo && photo.id !== prevPhotoId) {
    setPrevPhotoId(photo.id)
    setCategory(photo.category || '')
    setChapter(photo.chapter || 'unassigned')
    setCaption(photo.caption || '')
    setOrder(photo.order ?? 1)
    setIsFullResLoaded(false)
    setSaveSuccess(false)
  }

  // Keyboard navigation: Escape to close, Left/Right arrows to navigate
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft' && onNavigate && hasPrev) {
        onNavigate('prev')
      } else if (e.key === 'ArrowRight' && onNavigate && hasNext) {
        onNavigate('next')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, onNavigate, hasPrev, hasNext])

  // Prevent background scrolling while open
  useEffect(() => {
    if (photo) {
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = prevOverflow
      }
    }
  }, [photo])

  if (!photo) return null

  // Date metadata resolution
  const dateInfo = extractDateFromPhoto(photo)

  // Copy filename handler
  const handleCopyFilename = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(photo.filename)
    setCopiedFilename(true)
    setTimeout(() => setCopiedFilename(false), 1600)
  }

  // Save metadata changes
  const handleSaveMetadata = (e: React.FormEvent) => {
    e.preventDefault()
    const updated: MemoryPhoto = {
      ...photo,
      category: category.trim() === '' ? null : category,
      chapter: chapter === 'unassigned' || chapter.trim() === '' ? null : chapter,
      caption: caption.trim() === '' ? null : caption,
      order: Number(order) || photo.order,
    }
    onUpdatePhoto(updated)
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 1800)
  }

  // Touch handlers for mobile swipe
  const minSwipeDistance = 45
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd || !onNavigate) return
    const distance = touchStart - touchEnd
    if (distance > minSwipeDistance && hasNext) {
      onNavigate('next')
    } else if (distance < -minSwipeDistance && hasPrev) {
      onNavigate('prev')
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo viewer for ${photo.filename}`}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090B]/97 backdrop-blur-2xl select-none animate-in fade-in duration-200"
    >
      {/* Top Header Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute top-0 inset-x-0 h-16 sm:h-20 px-6 sm:px-10 flex items-center justify-between z-30 pointer-events-auto border-b border-white/[0.06] bg-[#08090B]/80 backdrop-blur-md"
      >
        {/* Frame Counter */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#C5BDAE] tracking-widest uppercase font-semibold">
            FRAME #{String(photo.order ?? currentIndex + 1).padStart(3, '0')}
          </span>
          <span className="w-3.5 h-[1px] bg-white/20" />
          <span className="font-mono text-xs text-[#92969B]">
            {currentIndex + 1} OF {totalCount}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Copy Filename */}
          <button
            type="button"
            onClick={handleCopyFilename}
            className="p-2 sm:px-3 sm:py-1.5 rounded-full border border-white/10 bg-[#171A20]/80 hover:bg-[#171A20] text-[#92969B] hover:text-[#F4F1EA] text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Copy exact original filename"
          >
            {copiedFilename ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copy Name</span>
              </>
            )}
          </button>

          {/* Download Original */}
          {!photo.isEmpty && (
            <a
              href={photo.src}
              download={photo.filename}
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-full border border-white/10 bg-[#171A20]/80 hover:bg-[#171A20] text-[#92969B] hover:text-[#F4F1EA] transition-colors"
              title="Download full photograph"
            >
              <Download className="w-4 h-4" />
            </a>
          )}

          {/* Toggle Metadata & Inspector Drawer */}
          <button
            type="button"
            onClick={() => setShowInspector((prev) => !prev)}
            className={`p-2 rounded-full border transition-colors cursor-pointer ${
              showInspector
                ? 'bg-[#C5BDAE]/20 border-[#C5BDAE] text-[#F4F1EA]'
                : 'border-white/10 bg-[#171A20]/80 hover:bg-[#171A20] text-[#92969B] hover:text-[#F4F1EA]'
            }`}
            title="Toggle Archive Metadata & Settings"
          >
            <Sliders className="w-4 h-4" />
          </button>

          {/* Close Lightbox */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full border border-white/10 bg-[#171A20]/80 hover:bg-[#171A20] text-[#92969B] hover:text-[#F4F1EA] transition-colors cursor-pointer ml-1"
            title="Close viewer (Escape)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Previous Arrow Control */}
      {hasPrev && onNavigate && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onNavigate('prev')
          }}
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 p-3 sm:p-3.5 rounded-full border border-white/10 bg-[#101216]/80 hover:bg-[#171A20] text-[#F4F1EA] hover:text-white transition-all hover:scale-105 cursor-pointer shadow-2xl flex items-center justify-center"
          title="Previous frame (Left arrow)"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Next Arrow Control */}
      {hasNext && onNavigate && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onNavigate('next')
          }}
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 p-3 sm:p-3.5 rounded-full border border-white/10 bg-[#101216]/80 hover:bg-[#171A20] text-[#F4F1EA] hover:text-white transition-all hover:scale-105 cursor-pointer shadow-2xl flex items-center justify-center"
          title="Next frame (Right arrow)"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Center Stage: Photograph Preserving Exact Proportions Edge-to-Edge */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-[92vw] max-h-[78vh] flex items-center justify-center p-2 sm:p-4 my-auto"
      >
        {photo.isEmpty ? (
          <div className="w-[320px] sm:w-[440px] aspect-[4/3] bg-[#101216] border border-dashed border-white/15 rounded-xl flex flex-col items-center justify-center p-8 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center mb-3">
              <AlertCircle className="w-6 h-6 text-[#C5BDAE]" />
            </div>
            <h3 className="font-mono text-sm text-[#F4F1EA] font-semibold tracking-wide">
              Raw Zero-Byte Empty Asset
            </h3>
            <p className="font-mono text-xs text-[#92969B] mt-1.5 break-all">
              {photo.filename}
            </p>
            <p className="text-[11px] text-[#92969B]/70 mt-2 max-w-xs">
              File exists in the memories manifest with 0 bytes. Preserved unmodified per archive policy.
            </p>
          </div>
        ) : (
          <div className="relative flex items-center justify-center max-w-[92vw] max-h-[78vh]">
            {/* Low-res blurred preview while full-res loads */}
            {photo.thumbnail && !isFullResLoaded && (
              <img
                src={encodeURI(photo.thumbnail)}
                alt=""
                aria-hidden="true"
                className="max-w-[90vw] max-h-[76vh] w-auto h-auto object-contain filter blur-md scale-95 opacity-50 transition-opacity"
              />
            )}

            {/* High-Resolution Photograph */}
            <img
              src={encodeURI(photo.src)}
              alt={photo.filename}
              onLoad={() => setIsFullResLoaded(true)}
              className={`max-w-[90vw] max-h-[76vh] w-auto h-auto object-contain rounded-sm shadow-2xl transition-opacity duration-300 filter contrast-[1.02] ${
                isFullResLoaded ? 'opacity-100' : 'opacity-0 absolute'
              }`}
            />
          </div>
        )}
      </div>

      {/* Bottom Editorial Information Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/95 to-transparent pt-10 pb-6 px-6 sm:px-12 z-30 pointer-events-auto border-t border-white/[0.04]"
      >
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-3 text-xs">
          {/* Filename & Caption */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p
                title={photo.filename}
                className="font-mono text-sm sm:text-base text-[#F4F1EA] font-semibold tracking-wide select-all"
              >
                {photo.filename}
              </p>
              {photo.isDuplicate && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-950/80 text-rose-300 border border-rose-800/40">
                  Duplicate
                </span>
              )}
            </div>

            {photo.caption && (
              <p className="font-editorial italic text-base sm:text-lg text-[#C5BDAE] font-light">
                "{photo.caption}"
              </p>
            )}
          </div>

          {/* Technical Metadata Specifications */}
          <div className="flex items-center gap-3 sm:gap-4 text-[11px] font-mono text-[#92969B] flex-wrap">
            {/* Dimensions */}
            <span className="text-[#F4F1EA]/90">
              {photo.width && photo.height
                ? `${photo.width} × ${photo.height} px`
                : 'Native Format'}
            </span>
            <span className="text-white/20">•</span>

            {/* Format */}
            <span className="uppercase text-[#C5BDAE]">
              {photo.fileFormat || 'JPEG'}
            </span>
            <span className="text-white/20">•</span>

            {/* File Size */}
            <span>{photo.fileSizeFormatted}</span>
            <span className="text-white/20">•</span>

            {/* Available Date Metadata */}
            <span className="flex items-center gap-1 text-[#F4F1EA]/80">
              <Calendar className="w-3 h-3 text-[#C5BDAE]" />
              {dateInfo.formatted}
            </span>

            {/* Category tag */}
            {photo.category && (
              <>
                <span className="text-white/20">•</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[#C5BDAE]">
                  <Tag className="w-2.5 h-2.5" />
                  {photo.category}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Slide-over Inspector Drawer for Metadata & Classification */}
      {showInspector && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-16 sm:top-20 bottom-0 w-full sm:w-[380px] bg-[#101216]/98 backdrop-blur-2xl border-l border-white/10 p-6 z-40 overflow-y-auto flex flex-col gap-5 text-left text-xs animate-in slide-in-from-right duration-300 shadow-2xl"
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="font-editorial text-lg text-[#F4F1EA] tracking-wide uppercase">
              Frame Registry Details
            </span>
            <button
              type="button"
              onClick={() => setShowInspector(false)}
              className="p-1 rounded text-[#92969B] hover:text-[#F4F1EA]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Technical Specs List */}
          <div className="space-y-2.5 font-mono text-[11px] bg-[#171A20] p-4 rounded-lg border border-white/5">
            <div className="flex justify-between py-0.5 border-b border-white/5">
              <span className="text-[#92969B]">Registry ID</span>
              <span className="text-[#F4F1EA]">{photo.id}</span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-white/5">
              <span className="text-[#92969B]">Dimensions</span>
              <span className="text-[#F4F1EA]">
                {photo.width && photo.height ? `${photo.width} × ${photo.height} px` : 'Pending scan'}
              </span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-white/5">
              <span className="text-[#92969B]">Orientation</span>
              <span className="text-[#F4F1EA] capitalize">{photo.orientation || 'Undetected'}</span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-white/5">
              <span className="text-[#92969B]">Format</span>
              <span className="text-[#F4F1EA]">{photo.fileFormat}</span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-white/5">
              <span className="text-[#92969B]">File Size</span>
              <span className="text-[#F4F1EA]">{photo.fileSizeFormatted}</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span className="text-[#92969B]">Date Record</span>
              <span className="text-[#F4F1EA]">{dateInfo.formatted}</span>
            </div>
          </div>

          {/* Interactive Classification Form */}
          <form onSubmit={handleSaveMetadata} className="space-y-4">
            <p className="font-editorial text-sm text-[#C5BDAE] uppercase tracking-wider">
              Editorial Classification
            </p>

            <div>
              <label className="block text-[11px] font-mono text-[#92969B] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#171A20] border border-white/10 rounded px-3 py-2 text-xs text-[#F4F1EA] focus:outline-none focus:border-[#C5BDAE]"
              >
                <option value="">Uncategorized</option>
                {PHOTO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {chapters.length > 0 && (
              <div>
                <label className="block text-[11px] font-mono text-[#92969B] mb-1">
                  Story Chapter
                </label>
                <select
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  className="w-full bg-[#171A20] border border-white/10 rounded px-3 py-2 text-xs text-[#F4F1EA] focus:outline-none focus:border-[#C5BDAE]"
                >
                  <option value="unassigned">Unassigned</option>
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.number}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono text-[#92969B] mb-1">
                Display Order Index
              </label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-[#171A20] border border-white/10 rounded px-3 py-2 text-xs text-[#F4F1EA] focus:outline-none focus:border-[#C5BDAE]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-[#92969B] mb-1">
                Editorial Caption
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={2}
                placeholder="Optional cinematic note..."
                className="w-full bg-[#171A20] border border-white/10 rounded px-3 py-2 text-xs text-[#F4F1EA] focus:outline-none focus:border-[#C5BDAE] resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded bg-[#C5BDAE]/20 hover:bg-[#C5BDAE]/30 text-[#F4F1EA] border border-[#C5BDAE]/40 font-mono text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer font-medium"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Changes Saved</span>
                </>
              ) : (
                <span>Update Metadata</span>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
