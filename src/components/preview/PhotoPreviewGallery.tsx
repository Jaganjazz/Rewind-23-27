import React, { useState, useMemo } from 'react'
import { memories as initialMemories, chapters } from '@/data'
import { 
  PHOTO_CATEGORIES, 
  type MemoryPhoto, 
  type PhotoCategory, 
  type PhotoOrientation 
} from '@/data/types'
import { PhotoCard } from './PhotoCard'
import { PhotoModal } from './PhotoModal'
import { Container } from '@/components/common/Container'
import { CreatorCredit } from '@/components/editorial/CreatorCredit'
import { 
  filterPhotos, 
  sortPhotos, 
  distributeIntoMasonryColumns,
  loadLocalOverrides, 
  saveLocalOverrides, 
  downloadManifestJson, 
  type PhotoSortOption 
} from '@/utils/photoUtils'
import { useMasonryColumnCount } from '@/hooks/useMasonryColumnCount'
import { 
  Search, 
  X, 
  ArrowUpDown, 
  Download, 
  RotateCcw, 
  Grid3X3, 
  LayoutGrid, 
  Image as ImageIcon,
  Compass
} from 'lucide-react'

interface PhotoPreviewGalleryProps {
  photos?: MemoryPhoto[]
  onUpdatePhoto?: (updated: MemoryPhoto) => void
}

export const PhotoPreviewGallery: React.FC<PhotoPreviewGalleryProps> = ({
  photos: propPhotos,
  onUpdatePhoto: propOnUpdatePhoto,
}) => {
  // Store all photos in state, merged with localStorage overrides if not provided via props
  const [internalPhotos, setInternalPhotos] = useState<MemoryPhoto[]>(() => {
    const overrides = loadLocalOverrides()
    return initialMemories.map((photo) => {
      if (overrides[photo.id]) {
        return { ...photo, ...overrides[photo.id] }
      }
      return photo
    })
  })

  const photos = propPhotos || internalPhotos

  const handleUpdatePhoto = (updatedPhoto: MemoryPhoto) => {
    if (propOnUpdatePhoto) {
      propOnUpdatePhoto(updatedPhoto)
    } else {
      setInternalPhotos((prev) => {
        const next = prev.map((p) => (p.id === updatedPhoto.id ? updatedPhoto : p))
        const overrides = loadLocalOverrides()
        overrides[updatedPhoto.id] = {
          category: updatedPhoto.category,
          chapter: updatedPhoto.chapter,
          caption: updatedPhoto.caption,
          order: updatedPhoto.order,
        }
        saveLocalOverrides(overrides)
        return next
      })
    }
  }

  // Filter & Search & Sort states
  const [searchTerm, setSearchTerm] = useState('')
  const [formatFilter, setFormatFilter] = useState<string>('all')
  const [orientationFilter, setOrientationFilter] = useState<PhotoOrientation | 'all'>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<PhotoSortOption>('order-asc')
  const [columnDensity, setColumnDensity] = useState<'normal' | 'compact'>('normal')

  // Lightbox Modal active photo ID
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null)

  const columnCount = useMasonryColumnCount(columnDensity === 'compact' ? 4 : 3)

  // Dynamically extract distinct available formats
  const availableFormats = useMemo(() => {
    const set = new Set<string>()
    photos.forEach((p) => {
      if (p.fileFormat) set.add(p.fileFormat.toUpperCase())
    })
    return Array.from(set).sort()
  }, [photos])

  // Dynamically extract distinct available categories
  const availableCategories = useMemo(() => {
    const set = new Set<string>(PHOTO_CATEGORIES)
    photos.forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return Array.from(set)
  }, [photos])

  // Processed (Filtered and Sorted) Photos
  const processedPhotos = useMemo(() => {
    // Note: Do not exclude images by default! status is 'all'
    const filtered = filterPhotos(photos, {
      status: 'all',
      format: formatFilter,
      category: categoryFilter as PhotoCategory | 'uncategorized' | 'all',
      orientation: orientationFilter,
      searchTerm,
    })
    return sortPhotos(filtered, sortBy)
  }, [photos, formatFilter, categoryFilter, orientationFilter, searchTerm, sortBy])

  const masonryColumns = useMemo(() => {
    return distributeIntoMasonryColumns(
      processedPhotos,
      columnCount,
      (p) => p.aspectRatio || (p.width && p.height ? p.width / p.height : 1.3333)
    )
  }, [processedPhotos, columnCount])

  // Active Photo index for Lightbox navigation
  const activePhotoIndex = useMemo(() => {
    return processedPhotos.findIndex((p) => p.id === activePhotoId)
  }, [processedPhotos, activePhotoId])

  const activePhoto = activePhotoIndex >= 0 ? processedPhotos[activePhotoIndex] : null

  const handleNavigatePhoto = (direction: 'next' | 'prev') => {
    if (activePhotoIndex === -1) return
    const nextIdx = direction === 'next' ? activePhotoIndex + 1 : activePhotoIndex - 1
    if (nextIdx >= 0 && nextIdx < processedPhotos.length) {
      setActivePhotoId(processedPhotos[nextIdx].id)
    }
  }

  // Check if any filters are currently active
  const isFiltered =
    searchTerm.trim() !== '' ||
    formatFilter !== 'all' ||
    orientationFilter !== 'all' ||
    categoryFilter !== 'all' ||
    sortBy !== 'order-asc'

  const handleResetFilters = () => {
    setSearchTerm('')
    setFormatFilter('all')
    setOrientationFilter('all')
    setCategoryFilter('all')
    setSortBy('order-asc')
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#F4F1EA] pb-32 selection:bg-[#C5BDAE]/30 selection:text-white">
      {/* Editorial Header Section */}
      <section className="relative pt-12 sm:pt-16 pb-8 sm:pb-12 border-b border-white/[0.08] bg-gradient-to-b from-[#0C0D10] via-[#040405] to-[#000000]">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-mono tracking-widest uppercase text-[#C5BDAE]">
                <Compass className="w-3 h-3 text-[#C5BDAE]" />
                <span>Cinematic Photography Archive</span>
                <span className="w-1 h-1 rounded-full bg-[#C5BDAE]/50" />
                <span>2023 — 2027</span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#F4F1EA] uppercase leading-[0.95]">
                The Explorer
              </h1>

              <p className="text-xs sm:text-sm font-sans text-[#92969B] leading-relaxed">
                Every captured moment preserved in its authentic, uncropped format. Original filenames, timestamps, and resolutions indexed directly on the frame.
              </p>
            </div>

            {/* Quick Metrics & Manifest Export */}
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <div className="px-3 py-2 rounded-lg bg-[#101216] border border-white/10 flex items-center gap-2.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#C5BDAE]" />
                <span className="text-[#92969B]">Total Frames:</span>
                <span className="text-[#F4F1EA] font-semibold">{photos.length}</span>
              </div>

              <button
                type="button"
                onClick={() => downloadManifestJson(photos)}
                className="px-3 py-2 rounded-lg bg-[#171A20] hover:bg-white/[0.08] border border-white/10 text-[#C5BDAE] hover:text-[#F4F1EA] text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
                title="Download complete memories.json manifest"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Manifest</span>
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* Sticky Cinematic Search & Filter Controls Bar */}
      <div className="sticky top-0 z-30 bg-[#08090B]/90 backdrop-blur-xl border-b border-white/[0.10] shadow-xl py-3.5">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
            {/* Search Input Bar */}
            <div className="relative flex-1 min-w-[240px] max-w-lg">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#92969B]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by exact original filename or keyword..."
                className="w-full bg-[#101216] border border-white/10 focus:border-[#C5BDAE]/60 focus:ring-1 focus:ring-[#C5BDAE]/30 rounded-lg pl-10 pr-9 py-2 text-xs font-mono text-[#F4F1EA] placeholder-[#92969B]/60 transition-all outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#92969B] hover:text-[#F4F1EA]"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter & Sort Controls Group */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap text-xs font-mono">
              {/* Format Filter */}
              <div className="flex items-center gap-1.5 bg-[#101216] border border-white/10 rounded-lg px-2.5 py-1.5">
                <span className="text-[#92969B] text-[11px] hidden sm:inline">Format:</span>
                <select
                  value={formatFilter}
                  onChange={(e) => setFormatFilter(e.target.value)}
                  className="bg-transparent text-[#F4F1EA] text-xs outline-none cursor-pointer"
                  aria-label="Filter by image format"
                >
                  <option value="all" className="bg-[#101216] text-[#F4F1EA]">All Formats</option>
                  {availableFormats.map((fmt) => (
                    <option key={fmt} value={fmt} className="bg-[#101216] text-[#F4F1EA]">
                      {fmt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Orientation Filter */}
              <div className="flex items-center gap-1.5 bg-[#101216] border border-white/10 rounded-lg px-2.5 py-1.5">
                <span className="text-[#92969B] text-[11px] hidden sm:inline">Aspect:</span>
                <select
                  value={orientationFilter}
                  onChange={(e) => setOrientationFilter(e.target.value as PhotoOrientation | 'all')}
                  className="bg-transparent text-[#F4F1EA] text-xs outline-none cursor-pointer capitalize"
                  aria-label="Filter by photo orientation"
                >
                  <option value="all" className="bg-[#101216] text-[#F4F1EA]">All Orientations</option>
                  <option value="landscape" className="bg-[#101216] text-[#F4F1EA]">Landscape</option>
                  <option value="portrait" className="bg-[#101216] text-[#F4F1EA]">Portrait</option>
                  <option value="square" className="bg-[#101216] text-[#F4F1EA]">Square</option>
                </select>
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-1.5 bg-[#101216] border border-white/10 rounded-lg px-2.5 py-1.5">
                <span className="text-[#92969B] text-[11px] hidden sm:inline">Category:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-transparent text-[#F4F1EA] text-xs outline-none cursor-pointer max-w-[130px] sm:max-w-none truncate"
                  aria-label="Filter by category"
                >
                  <option value="all" className="bg-[#101216] text-[#F4F1EA]">All Categories</option>
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#101216] text-[#F4F1EA]">
                      {cat}
                    </option>
                  ))}
                  <option value="uncategorized" className="bg-[#101216] text-[#F4F1EA]">Uncategorized</option>
                </select>
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-1.5 bg-[#101216] border border-white/10 rounded-lg px-2.5 py-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#C5BDAE]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as PhotoSortOption)}
                  className="bg-transparent text-[#F4F1EA] text-xs outline-none cursor-pointer"
                  aria-label="Sort photos"
                >
                  <option value="order-asc" className="bg-[#101216] text-[#F4F1EA]">Archive Order</option>
                  <option value="filename-asc" className="bg-[#101216] text-[#F4F1EA]">Filename: A → Z</option>
                  <option value="filename-desc" className="bg-[#101216] text-[#F4F1EA]">Filename: Z → A</option>
                  <option value="res-desc" className="bg-[#101216] text-[#F4F1EA]">Resolution: High → Low</option>
                  <option value="res-asc" className="bg-[#101216] text-[#F4F1EA]">Resolution: Low → High</option>
                  <option value="date-desc" className="bg-[#101216] text-[#F4F1EA]">Date: Newest First</option>
                  <option value="date-asc" className="bg-[#101216] text-[#F4F1EA]">Date: Oldest First</option>
                  <option value="size-desc" className="bg-[#101216] text-[#F4F1EA]">File Size: Largest</option>
                  <option value="size-asc" className="bg-[#101216] text-[#F4F1EA]">File Size: Smallest</option>
                </select>
              </div>

              {/* Column Density Toggle */}
              <div className="hidden lg:flex items-center p-0.5 rounded-lg border border-white/10 bg-[#101216]">
                <button
                  type="button"
                  onClick={() => setColumnDensity('normal')}
                  className={`p-1.5 rounded transition-colors ${
                    columnDensity === 'normal'
                      ? 'bg-white/10 text-[#F4F1EA]'
                      : 'text-[#92969B] hover:text-[#F4F1EA]'
                  }`}
                  title="3-column masonry view"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setColumnDensity('compact')}
                  className={`p-1.5 rounded transition-colors ${
                    columnDensity === 'compact'
                      ? 'bg-white/10 text-[#F4F1EA]'
                      : 'text-[#92969B] hover:text-[#F4F1EA]'
                  }`}
                  title="4-column masonry view"
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Reset Filters Action */}
              {isFiltered && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="p-1.5 rounded-lg bg-[#171A20] hover:bg-white/[0.08] text-[#C5BDAE] hover:text-white border border-white/10 transition-colors"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Active Filter Summary & Result Count Indicator */}
          <div className="mt-2.5 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#92969B]">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5BDAE]" />
              <span>
                Showing <strong className="text-[#F4F1EA] font-semibold">{processedPhotos.length}</strong> of{' '}
                <strong className="text-[#F4F1EA] font-semibold">{photos.length}</strong> discovered photographs
              </span>
              {isFiltered && (
                <span className="text-[#C5BDAE]/80 hidden sm:inline">
                  (Filtered view active)
                </span>
              )}
            </div>

            <span className="text-[10px] tracking-widest uppercase text-[#92969B]/70 hidden sm:inline">
              Preserving Native Aspect Ratios • Zero Face Cropping
            </span>
          </div>
        </Container>
      </div>

      {/* Main Photographic Gallery Display */}
      <main className="pt-8 sm:pt-10">
        <Container>
          {processedPhotos.length === 0 ? (
            <div className="py-24 text-center border border-dashed border-white/10 rounded-2xl bg-[#101216] max-w-xl mx-auto p-8">
              <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center mx-auto mb-3 text-[#92969B]">
                <Search className="w-5 h-5" />
              </div>
              <h2 className="font-editorial text-2xl text-[#F4F1EA]">No Photographs Matched</h2>
              <p className="text-xs text-[#92969B] mt-1.5 max-w-sm mx-auto">
                No frames matched your search query or active filter settings.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 px-4 py-2 rounded-lg bg-[#171A20] hover:bg-white/10 text-[#F4F1EA] border border-white/15 text-xs font-mono transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            /* Balanced 2-Column Mobile / 3- or 4-Column Desktop Dribbble Masonry Gallery */
            <div
              className={`grid gap-2.5 sm:gap-4 lg:gap-5 items-start ${
                columnCount === 4
                  ? 'grid-cols-4'
                  : columnCount === 3
                    ? 'grid-cols-3'
                    : columnCount === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-1'
              }`}
            >
              {masonryColumns.map((colItems, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-2.5 sm:gap-4 lg:gap-5 min-w-0">
                  {colItems.map(({ item: photo, index: idx }) => (
                    <PhotoCard
                      key={photo.id}
                      photo={photo}
                      index={idx}
                      onOpenModal={(p) => setActivePhotoId(p.id)}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </Container>
      </main>

      {/* Credits Footer */}
      <footer className="mt-20 pt-10 pb-24 sm:pb-10 border-t border-white/[0.08]">
        <Container>
          <CreatorCredit />
        </Container>
      </footer>

      {/* Fullscreen Cinematic Lightbox Modal */}
      {activePhoto && (
        <PhotoModal
          photo={activePhoto}
          chapters={chapters}
          totalCount={processedPhotos.length}
          currentIndex={activePhotoIndex}
          onClose={() => setActivePhotoId(null)}
          onUpdatePhoto={handleUpdatePhoto}
          onNavigate={handleNavigatePhoto}
          hasPrev={activePhotoIndex > 0}
          hasNext={activePhotoIndex < processedPhotos.length - 1}
        />
      )}
    </div>
  )
}
