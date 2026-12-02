import React, { useState, useMemo, useEffect, useRef } from 'react'
import type { MemoryPhoto } from '@/data/types'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'
import { distributeIntoMasonryColumns } from '@/utils/photoUtils'
import { useMasonryColumnCount } from '@/hooks/useMasonryColumnCount'
import { MemoryWallItem } from '@/components/gallery/MemoryWallItem'
import { MemoryLightbox } from '@/components/gallery/MemoryLightbox'
import { EditorialContainer } from '@/components/editorial/EditorialGrid'
import { Filter } from 'lucide-react'

interface MemoryWallProps {
  photos: MemoryPhoto[]
}

type WallFilter = 'all' | 'portrait' | 'landscape' | string

export const MemoryWall: React.FC<MemoryWallProps> = ({ photos }) => {
  const [activeFilter, setActiveFilter] = useState<WallFilter>('all')
  const [lightboxPhoto, setLightboxPhoto] = useState<MemoryPhoto | null>(null)
  const wallContainerRef = useRef<HTMLDivElement>(null)
  const columnCount = useMasonryColumnCount(3)

  // Filter out 0-byte empty files from the visual memory wall
  const displayablePhotos = useMemo(() => {
    return photos.filter((p) => !p.isEmpty)
  }, [photos])

  // Extract distinct folder/category tabs present in the photo set
  const availableCategories = useMemo(() => {
    const seen = new Set<string>()
    displayablePhotos.forEach((p) => {
      if (p.category) seen.add(p.category)
    })
    return Array.from(seen)
  }, [displayablePhotos])

  // Filtered photos according to active tab
  const filteredPhotos = useMemo(() => {
    return displayablePhotos.filter((photo) => {
      if (activeFilter === 'all') return true
      if (activeFilter === 'portrait') return photo.orientation === 'portrait'
      if (activeFilter === 'landscape') return photo.orientation === 'landscape'
      return photo.category === activeFilter
    })
  }, [displayablePhotos, activeFilter])

  // Distribute evenly into responsive 3-column masonry (desktop) / 2 (tablet) / 1 (mobile)
  const columns = useMemo(() => {
    return distributeIntoMasonryColumns(
      filteredPhotos,
      columnCount,
      (p) => p.aspectRatio || (p.width && p.height ? p.width / p.height : 1.3333)
    )
  }, [filteredPhotos, columnCount])

  // Subtle one-time GSAP entrance on initial view
  useEffect(() => {
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const items = wallContainerRef.current?.querySelectorAll('.masonry-wall-item')
      if (items && items.length > 0) {
        gsap.from(items, {
          opacity: 0,
          y: 20,
          stagger: 0.025,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: wallContainerRef.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        })
      }
    }, wallContainerRef)

    return () => ctx.revert()
  }, [activeFilter, filteredPhotos.length])

  const handleLightboxNavigate = (newIndex: number) => {
    if (newIndex >= 0 && newIndex < filteredPhotos.length) {
      setLightboxPhoto(filteredPhotos[newIndex])
    }
  }

  return (
    <section id="memory-wall" className="py-20 sm:py-28 bg-[#000000] text-[#F4F1EA] border-b border-white/[0.10]">
      <EditorialContainer>
        {/* Clean Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2.5 max-w-2xl">
            <h2 className="font-editorial text-4xl sm:text-6xl font-light text-[#F4F1EA] leading-[0.95] tracking-[-0.03em]">
              Memory Gallery
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#93969B] leading-relaxed font-light">
              Every shared frame arranged in its natural proportions across {displayablePhotos.length} photographs.
            </p>
          </div>

          <div className="text-xs font-sans text-[#93969B]">
            Showing <span className="text-[#F4F1EA] font-medium">{filteredPhotos.length}</span> of {displayablePhotos.length} frames
          </div>
        </div>

        {/* Clean Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#F4F1EA] text-[#000000]'
                : 'bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] border border-white/10'
            }`}
          >
            All ({displayablePhotos.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('portrait')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'portrait'
                ? 'bg-[#F4F1EA] text-[#000000]'
                : 'bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] border border-white/10'
            }`}
          >
            Portrait
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('landscape')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'landscape'
                ? 'bg-[#F4F1EA] text-[#000000]'
                : 'bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] border border-white/10'
            }`}
          >
            Landscape
          </button>

          {availableCategories.slice(0, 8).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeFilter === cat
                  ? 'bg-[#F4F1EA] text-[#000000]'
                  : 'bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 3-Column Balanced Masonry Gallery */}
        {filteredPhotos.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-white/10 bg-[#08090B] rounded-xl">
            <Filter className="w-8 h-8 text-[#93969B] mx-auto mb-2" />
            <p className="font-editorial text-lg text-[#F4F1EA]">No photographs under this filter</p>
            <p className="text-xs text-[#93969B] mt-1">Select All to view the full gallery</p>
          </div>
        ) : (
          <div
            ref={wallContainerRef}
            className={`grid gap-4 lg:gap-5 items-start ${
              columnCount === 3
                ? 'grid-cols-3'
                : columnCount === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1'
            }`}
          >
            {columns.map((colItems, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-4 lg:gap-5 min-w-0">
                {colItems.map(({ item: photo, index }) => (
                  <div key={photo.id} className="masonry-wall-item">
                    <MemoryWallItem
                      photo={photo}
                      displayIndex={index + 1}
                      onClick={() => setLightboxPhoto(photo)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </EditorialContainer>

      {/* Lightbox Modal */}
      <MemoryLightbox
        photo={lightboxPhoto}
        allPhotos={filteredPhotos}
        onClose={() => setLightboxPhoto(null)}
        onNavigate={handleLightboxNavigate}
      />
    </section>
  )
}
