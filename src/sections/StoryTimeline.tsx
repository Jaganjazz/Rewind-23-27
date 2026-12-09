import React, { useState, useMemo, useEffect, useRef } from 'react'
import {
  folderChapters as defaultFolderChapters,
  chapters as initialChapters,
} from '@/data'
import type { FolderChapter, MemoryPhoto } from '@/data/types'
import { FolderChapterSection } from './FolderChapterSection'
import { ChapterSection } from './ChapterSection'
import { PhotoModal } from '@/components/preview/PhotoModal'
import { FolderGit2 } from 'lucide-react'

interface StoryTimelineProps {
  photos: MemoryPhoto[]
  folderChaptersList?: FolderChapter[]
  onUpdatePhoto?: (photo: MemoryPhoto) => void
}

export const StoryTimeline: React.FC<StoryTimelineProps> = ({
  photos,
  folderChaptersList = defaultFolderChapters,
  onUpdatePhoto,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null)
  const [timelineMode, setTimelineMode] = useState<'folders' | 'fourYears'>('folders')
  const [activeChapterId, setActiveChapterId] = useState<string>(folderChaptersList[0]?.id || '')

  const navRailRef = useRef<HTMLDivElement>(null)

  // Sort folder chapters by order (1..19)
  const sortedFolderChapters = useMemo(() => {
    return [...folderChaptersList].sort((a, b) => a.order - b.order)
  }, [folderChaptersList])

  // Legacy 4-year storyline chapters (1..4)
  const legacyChapters = useMemo(() => {
    return initialChapters
      .filter((c) => c.id !== 'unassigned')
      .sort((a, b) => a.order - b.order)
  }, [])

  // Photos grouped by legacy 4-year chapters for compatibility
  const photosByLegacyChapter = useMemo(() => {
    const map: Record<string, MemoryPhoto[]> = {
      'chapter-1': [],
      'chapter-2': [],
      'chapter-3': [],
      'chapter-4': [],
    }
    photos.forEach((photo) => {
      if (photo.chapter && map[photo.chapter]) {
        map[photo.chapter].push(photo)
      }
    })
    return map
  }, [photos])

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
  }, [timelineMode, sortedFolderChapters])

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
      {/* 1. Sticky Folder Chapter Indicator Rail */}
      <div className="sticky top-0 z-30 w-full bg-[#08090B]/95 backdrop-blur-md border-b border-white/[0.10] py-2 px-3 sm:px-8 lg:px-16 flex items-center justify-between gap-2 text-xs font-mono shadow-md">
        {/* Left: Section Label & Mode Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#111317] border border-white/10 text-[10px] uppercase font-bold text-[#C5BDAE]">
            <FolderGit2 className="w-3 h-3 text-[#C5BDAE]" />
            <span className="sm:hidden">{sortedFolderChapters.length}</span>
            <span className="hidden sm:inline">CHAPTERS ({sortedFolderChapters.length})</span>
          </div>

          {/* Mode Switcher */}
          <div className="hidden lg:flex items-center rounded border border-white/10 bg-[#111317] p-0.5 text-[9px] uppercase">
            <button
              type="button"
              onClick={() => setTimelineMode('folders')}
              className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                timelineMode === 'folders'
                  ? 'bg-[#C5BDAE] text-[#08090B] font-bold'
                  : 'text-[#93969B] hover:text-[#F4F1EA]'
              }`}
            >
              19 Folder Events
            </button>
            <button
              type="button"
              onClick={() => setTimelineMode('fourYears')}
              className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                timelineMode === 'fourYears'
                  ? 'bg-[#C5BDAE] text-[#08090B] font-bold'
                  : 'text-[#93969B] hover:text-[#F4F1EA]'
              }`}
            >
              4-Year Arc
            </button>
          </div>
        </div>

        {/* Right: Horizontally Scrollable Chapters Navigation Bar */}
        <div
          ref={navRailRef}
          className="flex items-center gap-1.5 overflow-x-auto w-full justify-start md:justify-end scrollbar-none py-0.5 snap-x"
        >
          {timelineMode === 'folders'
            ? sortedFolderChapters.map((ch) => {
                const isActive = activeChapterId === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    data-target={ch.id}
                    onClick={() => handleScrollToChapter(ch.id)}
                    className={`snap-start px-2.5 sm:px-3 py-1.5 rounded text-[10px] sm:text-[11px] uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 border ${
                      isActive
                        ? 'bg-[#C5BDAE] text-[#08090B] font-bold border-[#C5BDAE] shadow-sm shadow-[#C5BDAE]/20 sm:scale-105'
                        : 'text-[#93969B] hover:text-[#F4F1EA] hover:bg-white/[0.06] border-transparent'
                    }`}
                    title={`Jump to ${ch.title} (${ch.photoCount} photos)`}
                  >
                    <span className={isActive ? 'text-[#08090B]' : 'text-[#C5BDAE]'}>
                      {ch.number}.
                    </span>
                    <span className="truncate max-w-[140px] sm:max-w-none">{ch.title}</span>
                    <span className={`text-[9px] ${isActive ? 'text-[#08090B]/70' : 'text-[#93969B]/60'}`}>
                      ({ch.photoCount})
                    </span>
                  </button>
                )
              })
            : legacyChapters.map((ch) => {
                const count = photosByLegacyChapter[ch.id]?.length || 0
                const isActive = activeChapterId === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    data-target={ch.id}
                    onClick={() => handleScrollToChapter(ch.id)}
                    className={`px-3 py-1 rounded text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#C5BDAE] text-[#08090B] font-bold'
                        : 'text-[#93969B] hover:text-[#F4F1EA] hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="text-[#C5BDAE]">0{ch.order}.</span>
                    <span>{ch.title}</span>
                    <span className="text-[9px] text-[#93969B]/60">({count})</span>
                  </button>
                )
              })}
        </div>
      </div>

      {/* 2. Chapters Sequence */}
      <div>
        {timelineMode === 'folders' ? (
          sortedFolderChapters.map((chapter, idx) => (
            <FolderChapterSection
              key={chapter.id}
              chapter={chapter}
              isLastChapter={idx === sortedFolderChapters.length - 1}
              nextChapter={sortedFolderChapters[idx + 1] || null}
              totalChapters={sortedFolderChapters.length}
              totalPhotos={totalFolderPhotos}
              onPhotoClick={(p) => setSelectedPhoto(p)}
            />
          ))
        ) : (
          legacyChapters.map((chapter, idx) => (
            <ChapterSection
              key={chapter.id}
              chapter={chapter}
              photos={photosByLegacyChapter[chapter.id] || []}
              isLastChapter={idx === legacyChapters.length - 1}
              onPhotoClick={(p) => setSelectedPhoto(p)}
            />
          ))
        )}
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
