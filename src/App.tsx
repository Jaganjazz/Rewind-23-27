import { useState } from 'react'
import { allFolderMemories, folderChapters, memories as initialMemories } from '@/data'
import type { MemoryPhoto } from '@/data/types'
import { loadLocalOverrides, saveLocalOverrides } from '@/utils/photoUtils'
import { AudioProvider } from '@/context/AudioContext'
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider'
import { GrainOverlay, MinimalNavbar, ScrollProgress } from '@/components/editorial'
import { CinematicHero } from '@/sections/CinematicHero'
import { CinematicRewind } from '@/components/cinematic'
import { StoryTimeline } from '@/sections/StoryTimeline'
import { MemoryWall } from '@/sections/MemoryWall'
import { FinalFrame } from '@/sections/FinalFrame'
import { PhotoPreviewGallery } from '@/components/preview/PhotoPreviewGallery'

export function App() {
  const [activeView, setActiveView] = useState<'story' | 'archive'>('story')

  // Load all 153 real folder-mapped photos merged with local overrides
  const [photos, setPhotos] = useState<MemoryPhoto[]>(() => {
    const sourcePhotos = allFolderMemories.length > 0 ? allFolderMemories : initialMemories
    const overrides = loadLocalOverrides()
    return sourcePhotos.map((photo) => {
      if (overrides[photo.id]) {
        return { ...photo, ...overrides[photo.id] }
      }
      return photo
    })
  })

  const handleUpdatePhoto = (updated: MemoryPhoto) => {
    setPhotos((prev) => {
      const next = prev.map((p) => (p.id === updated.id ? updated : p))
      const overrides = loadLocalOverrides()
      overrides[updated.id] = {
        category: updated.category,
        chapter: updated.chapter,
        caption: updated.caption,
        order: updated.order,
      }
      saveLocalOverrides(overrides)
      return next
    })
  }

  const handleScrollToCinematic = () => {
    const el = document.getElementById('cinematic-rewind')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleScrollToTimeline = () => {
    const el = document.getElementById('story-timeline')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleReplayJourney = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <AudioProvider>
      <SmoothScrollProvider>
        <div className="relative min-h-screen bg-[#08090B] text-[#F4F1EA]">
          {/* Subtle Hairline Scroll Progress Indicator */}
          <ScrollProgress />

          {/* Persistent 35mm Subtle Film Grain Overlay */}
          <GrainOverlay />

          {/* Minimal Editorial Navigation */}
          <MinimalNavbar
            activeView={activeView}
            onViewChange={setActiveView}
            totalPhotos={photos.length}
          />

          {activeView === 'story' ? (
            <main>
              {/* 1. Cinematic Opening Introduction Screen */}
              <CinematicHero
                onExploreClick={handleScrollToCinematic}
                totalPhotos={photos.length}
              />

              {/* 2. Cinematic Floating Photo Memory Experience */}
              <CinematicRewind
                photos={photos}
                onContinueToTimeline={handleScrollToTimeline}
              />

              {/* 3. Folder-Wise Story Timeline (19 Event Chapters) */}
              <div id="story-timeline">
                <StoryTimeline
                  photos={photos}
                  folderChaptersList={folderChapters}
                  onUpdatePhoto={handleUpdatePhoto}
                />
              </div>

              {/* 4. Interactive Memory Wall */}
              <MemoryWall photos={photos} />

              {/* 5. Phase 09: Emotional Final Frame & Soundtrack Section */}
              <FinalFrame
                onReplayClick={handleReplayJourney}
                totalPhotos={photos.length}
              />
            </main>
          ) : (
            <main>
              {/* Cinematic Photo Explorer & Archive */}
              <PhotoPreviewGallery photos={photos} onUpdatePhoto={handleUpdatePhoto} />
            </main>
          )}
        </div>
      </SmoothScrollProvider>
    </AudioProvider>
  )
}

export default App
