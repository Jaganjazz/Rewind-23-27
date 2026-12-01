import React, { useState, useMemo, useEffect, useRef } from 'react'
import type { MemoryPhoto, PhotoCategory } from '@/data/types'
import { PHOTO_CATEGORIES } from '@/data/types'
import { gsap } from '@/animations/gsap'
import { MemoryWallItem, type MemoryWallVariant } from '@/components/gallery/MemoryWallItem'
import { MemoryLightbox } from '@/components/gallery/MemoryLightbox'
import { EditorialContainer } from '@/components/editorial/EditorialGrid'
import { Images, Filter, Camera } from 'lucide-react'

interface MemoryWallProps {
  photos: MemoryPhoto[]
}

type WallFilter = 'all' | 'featured' | 'polaroids' | PhotoCategory

export const MemoryWall: React.FC<MemoryWallProps> = ({ photos }) => {
  const [activeFilter, setActiveFilter] = useState<WallFilter>('all')
  const [lightboxPhoto, setLightboxPhoto] = useState<MemoryPhoto | null>(null)
  const wallContainerRef = useRef<HTMLDivElement>(null)

  // Filter out 0-byte empty files from the visual memory wall
  const displayablePhotos = useMemo(() => {
    return photos.filter((p) => !p.isEmpty)
  }, [photos])

  // Determine variants (polaroid, featured, standard) across the list
  const photosWithVariants = useMemo(() => {
    return displayablePhotos.map((photo, index) => {
      let variant: MemoryWallVariant = 'standard'
      let rotation = 0

      // Every 12th photo is a large featured frame
      if (index % 12 === 0) {
        variant = 'featured'
      }
      // Selected portrait or candid photos styled as vintage polaroids
      else if (index % 5 === 2 || photo.orientation === 'portrait') {
        variant = 'polaroid'
        // Alternating subtle organic tilt
        rotation = (index % 3 === 0) ? -1.8 : (index % 3 === 1) ? 1.4 : -0.8
      }

      return {
        photo,
        variant,
        rotation,
      }
    })
  }, [displayablePhotos])

  // Filtered photos according to active tab
  const filteredItems = useMemo(() => {
    return photosWithVariants.filter(({ photo, variant }) => {
      if (activeFilter === 'all') return true
      if (activeFilter === 'featured') return variant === 'featured'
      if (activeFilter === 'polaroids') return variant === 'polaroid'
      return photo.category === activeFilter
    })
  }, [photosWithVariants, activeFilter])

  // GSAP ScrollTrigger reveals for masonry items
  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = wallContainerRef.current?.querySelectorAll('.masonry-wall-item')
      if (items && items.length > 0) {
        gsap.from(items, {
          opacity: 0,
          y: 30,
          stagger: 0.04,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: wallContainerRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        })
      }
    }, wallContainerRef)

    return () => ctx.revert()
  }, [activeFilter, filteredItems.length])

  // Lightbox navigation
  const activePhotosList = useMemo(() => {
    return filteredItems.map((item) => item.photo)
  }, [filteredItems])

  const handleLightboxNavigate = (newIndex: number) => {
    if (newIndex >= 0 && newIndex < activePhotosList.length) {
      setLightboxPhoto(activePhotosList[newIndex])
    }
  }

  return (
    <section id="memory-wall" className="py-24 sm:py-32 bg-[#08090B] text-[#F4F1EA] border-b border-white/[0.12]">
      <EditorialContainer>
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C5BDAE]" />
              <span className="font-sans text-[10px] tracking-[0.3em] text-[#C5BDAE] uppercase font-semibold">
                CURATED ARCHIVE • THE MEMORY WALL
              </span>
            </div>
            <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-light text-[#F4F1EA] leading-[0.9] tracking-[-0.03em]">
              The Asymmetric Mosaic
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#93969B] leading-relaxed font-light">
              An unscripted tapestry of four unforgettable years. Intimate polaroids, expansive landscapes, 
              and uncropped candids presented in high fidelity.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-[#93969B]">
            <span className="flex items-center gap-1.5 text-[#C5BDAE]">
              <Images className="w-4 h-4 text-[#C5BDAE]" />
              {displayablePhotos.length} FRAMES ARCHIVED
            </span>
          </div>
        </div>

        {/* Filter Navigation Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 scrollbar-none border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#C5BDAE] text-[#08090B] font-bold shadow-md shadow-[#C5BDAE]/10'
                : 'bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] border border-white/10'
            }`}
          >
            All Frames ({displayablePhotos.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('polaroids')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'polaroids'
                ? 'bg-[#C5BDAE] text-[#08090B] font-bold'
                : 'bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] border border-white/10'
            }`}
          >
            Polaroids
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('featured')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === 'featured'
                ? 'bg-[#C5BDAE] text-[#08090B] font-bold'
                : 'bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] border border-white/10'
            }`}
          >
            Featured
          </button>

          {/* Categories */}
          {PHOTO_CATEGORIES.slice(0, 4).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer ${
                activeFilter === cat
                  ? 'bg-[#C5BDAE] text-[#08090B] font-bold'
                  : 'bg-[#111317] text-[#93969B] hover:text-[#F4F1EA] border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Asymmetric Masonry Columns */}
        {filteredItems.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-white/10 bg-[#111317]/20 rounded">
            <Filter className="w-8 h-8 text-[#93969B] mx-auto mb-2" />
            <p className="font-editorial text-lg text-[#F4F1EA]">No photographs under this view</p>
            <p className="text-xs font-mono text-[#93969B] mt-1">Try switching to 'All Frames'</p>
          </div>
        ) : (
          <div
            ref={wallContainerRef}
            className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6"
          >
            {filteredItems.map(({ photo, variant, rotation }) => (
              <div key={photo.id} className="masonry-wall-item break-inside-avoid">
                <MemoryWallItem
                  photo={photo}
                  variant={variant}
                  rotationDeg={rotation}
                  onClick={() => setLightboxPhoto(photo)}
                />
              </div>
            ))}
          </div>
        )}

        {/* Footer Note */}
        <div className="mt-16 pt-8 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#93969B]">
          <span>CLICK ANY FRAME FOR EXPANDED EDITORIAL LIGHTBOX</span>
          <span className="flex items-center gap-1.5 text-[#C5BDAE]">
            <Camera className="w-3.5 h-3.5" />
            HIGH FIDELITY PRESERVATION
          </span>
        </div>
      </EditorialContainer>

      {/* Lightbox Modal */}
      <MemoryLightbox
        photo={lightboxPhoto}
        allPhotos={activePhotosList}
        onClose={() => setLightboxPhoto(null)}
        onNavigate={handleLightboxNavigate}
      />
    </section>
  )
}
