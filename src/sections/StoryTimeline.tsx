import React, { useState, useMemo, useEffect, useRef } from 'react'
import {
  folderChapters as defaultFolderChapters,
  chapters as initialChapters,
} from '@/data'
import type { FolderChapter, MemoryPhoto } from '@/data/types'
import { FolderChapterSection } from './FolderChapterSection'
import { PhotoModal } from '@/components/preview/PhotoModal'

interface StoryTimelineProps {
  photos: MemoryPhoto[]
  folderChaptersList?: FolderChapter[]
  onUpdatePhoto?: (photo: MemoryPhoto) => void
}

export const StoryTimeline: React.FC<StoryTimelineProps> = ({
  folderChaptersList = defaultFolderChapters,
  onUpdatePhoto,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null)
  const [activeChapterId, setActiveChapterId] = useState<string>(folderChaptersList[0]?.id || '')

  const navRailRef = useRef<HTMLDivElement>(null)

  // Sort folder chapters by order (1..19)
  const sortedFolderChapters = useMemo(() => {
    return [...folderChaptersList].sort((a, b) => a.order - b.order)
  }, [folderChaptersList])

  // Track active chapter during scroll using IntersectionObserver
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapterId(entry.target.id)

            // Auto-scroll the nav button into view smoothly
            const btn = navRailRef.current?.querySelector(`[data-target="${entry.target.id}"]`)
            if (btn) {
              btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
            }
          }
        })
      },
      {
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0,
      }
    )

    const chapterElements = document.querySelectorAll('article[id^="chapter-"]')
    chapterElements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [sortedFolderChapters])

  const handleScrollToChapter = (chapterId: string) => {
    const el = document.getElementById(chapterId)
    if (el) {
      const offset = 90
      const bodyRect = document.body.getBoundingClientRect().top
      const elementRect = el.getBoundingClientRect().top
      const elementPosition = elementRect - bodyRect
      const offsetPosition = elementPosition - offset

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      })
    }
  }

  const totalFolderPhotos = sortedFolderChapters.reduce((sum, ch) => sum + ch.photoCount, 0)

  return (
    <div className="relative bg-[#08090B] text-[#F4F1EA]">
      {/* 1. Minimal Chapter Strip */}
      <div className="sticky top-0 z-30 w-full bg-[#08090B]/90 backdrop-blur-md border-b border-white/[0.08] py-2 px-4 sm:px-8 lg:px-16">
        <div
          ref={navRailRef}
          className="flex items-center gap-1.5 overflow-x-auto w-full justify-start scrollbar-none py-0.5"
        >
          {sortedFolderChapters.map((ch) => {
            const isActive = activeChapterId === ch.id
            return (
              <button
                key={ch.id}
                type="button"
                data-target={ch.id}
                onClick={() => handleScrollToChapter(ch.id)}
                className={`px-3 py-1 rounded-full text-[11px] tracking-wide transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#C5BDAE]/20 text-[#F4F1EA] font-medium border border-[#C5BDAE]/40'
                    : 'text-[#93969B]/80 hover:text-[#F4F1EA] border border-transparent'
                }`}
              >
                {ch.title}
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Chapters Sequence */}
      <div>
        {sortedFolderChapters.map((chapter, idx) => (
          <FolderChapterSection
            key={chapter.id}
            chapter={chapter}
            isLastChapter={idx === sortedFolderChapters.length - 1}
            nextChapter={sortedFolderChapters[idx + 1] || null}
            totalChapters={sortedFolderChapters.length}
            totalPhotos={totalFolderPhotos}
            onPhotoClick={(p) => setSelectedPhoto(p)}
          />
        ))}
      </div>

      {/* 3. Lightbox / Inspector Modal */}
      {selectedPhoto && (
        <PhotoModal
          photo={selectedPhoto}
          chapters={initialChapters}
          onClose={() => setSelectedPhoto(null)}
          onUpdatePhoto={(updated) => {
            setSelectedPhoto(updated)
            if (onUpdatePhoto) onUpdatePhoto(updated)
          }}
        />
      )}
    </div>
  )
}
