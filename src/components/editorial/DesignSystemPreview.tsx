import React from 'react'
import { memories } from '@/data'
import { 
  EditorialHeadline, 
  EyebrowLabel, 
  EditorialText, 
  PullQuote, 
  ChapterMarker 
} from './Typography'
import { CinematicFrame } from './CinematicFrame'
import { 
  EditorialContainer, 
  EditorialSpread, 
  Diptych, 
  Triptych, 
  EditorialDivider 
} from './EditorialGrid'

export const DesignSystemPreview: React.FC = () => {
  // Grab a few displayable valid photographs to demonstrate real compositions
  const validPhotos = memories.filter((m) => !m.isEmpty)
  const heroPhoto = validPhotos[1] || validPhotos[0]
  const diptychLeft = validPhotos[2] || validPhotos[0]
  const diptychRight = validPhotos[3] || validPhotos[0]
  const triptychA = validPhotos[4] || validPhotos[0]
  const triptychB = validPhotos[5] || validPhotos[0]
  const triptychC = validPhotos[6] || validPhotos[0]

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F4F1EA] selection:bg-[#C5BDAE]/25 selection:text-[#F4F1EA]">
      {/* 1. Hero Title Spread */}
      <section className="py-20 sm:py-28 lg:py-36 border-b border-white/[0.12]">
        <EditorialContainer>
          <div className="space-y-6 max-w-5xl">
            <div className="flex items-center gap-3">
              <ChapterMarker number="01" title="VISUAL IDENTITY &amp; DESIGN SYSTEM" />
            </div>

            <EditorialHeadline size="hero" className="mt-4">
              THE REWIND.
            </EditorialHeadline>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-4 items-baseline">
              <div className="md:col-span-4">
                <EyebrowLabel accent>A Four-Year Narrative</EyebrowLabel>
                <p className="font-editorial italic text-2xl text-[#C5BDAE] mt-1 font-light">
                  2023 — 2027
                </p>
              </div>
              <div className="md:col-span-8">
                <EditorialText lead>
                  A premium cinematic editorial photography archive celebrating brotherhood, growth, 
                  unscripted late nights, and the fleeting moments that defined an unforgettable era.
                </EditorialText>
              </div>
            </div>
          </div>
        </EditorialContainer>
      </section>

      {/* 2. Color Palette & Design Tokens Showcase */}
      <section className="py-16 sm:py-20 border-b border-white/[0.08] bg-[#111317]/40">
        <EditorialContainer>
          <div className="mb-10">
            <EyebrowLabel>Design Tokens</EyebrowLabel>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA] font-light mt-1">
              Curated Chromatic Architecture
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 font-mono text-xs">
            {/* Background */}
            <div className="p-4 border border-white/[0.12] bg-[#08090B] flex flex-col justify-between h-32">
              <div className="w-4 h-4 rounded-full border border-white/20 bg-[#08090B]" />
              <div>
                <p className="text-[#F4F1EA] font-semibold">Background</p>
                <p className="text-[#93969B] text-[11px]">#08090B</p>
              </div>
            </div>

            {/* Secondary Background */}
            <div className="p-4 border border-white/[0.12] bg-[#111317] flex flex-col justify-between h-32">
              <div className="w-4 h-4 rounded-full border border-white/20 bg-[#111317]" />
              <div>
                <p className="text-[#F4F1EA] font-semibold">Secondary</p>
                <p className="text-[#93969B] text-[11px]">#111317</p>
              </div>
            </div>

            {/* Primary Text */}
            <div className="p-4 border border-white/[0.12] bg-[#08090B] flex flex-col justify-between h-32">
              <div className="w-4 h-4 rounded-full bg-[#F4F1EA]" />
              <div>
                <p className="text-[#F4F1EA] font-semibold">Primary Text</p>
                <p className="text-[#93969B] text-[11px]">#F4F1EA</p>
              </div>
            </div>

            {/* Secondary Text */}
            <div className="p-4 border border-white/[0.12] bg-[#08090B] flex flex-col justify-between h-32">
              <div className="w-4 h-4 rounded-full bg-[#93969B]" />
              <div>
                <p className="text-[#F4F1EA] font-semibold">Secondary Text</p>
                <p className="text-[#93969B] text-[11px]">#93969B</p>
              </div>
            </div>

            {/* Accent */}
            <div className="p-4 border border-white/[0.12] bg-[#08090B] flex flex-col justify-between h-32">
              <div className="w-4 h-4 rounded-full bg-[#C5BDAE]" />
              <div>
                <p className="text-[#F4F1EA] font-semibold">Accent Warm</p>
                <p className="text-[#93969B] text-[11px]">#C5BDAE</p>
              </div>
            </div>

            {/* Subtle Borders */}
            <div className="p-4 border border-white/[0.12] bg-[#08090B] flex flex-col justify-between h-32">
              <div className="w-4 h-4 rounded-full border border-white/40" />
              <div>
                <p className="text-[#F4F1EA] font-semibold">Borders</p>
                <p className="text-[#93969B] text-[11px]">rgba(255,255,255,0.12)</p>
              </div>
            </div>
          </div>
        </EditorialContainer>
      </section>

      {/* 3. Large Cinematic Photography Composition */}
      <section className="py-16 sm:py-24 border-b border-white/[0.08]">
        <EditorialContainer>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <EyebrowLabel accent>Composition 01 — Full Bleed Canvas</EyebrowLabel>
              <h2 className="font-editorial text-3xl sm:text-5xl text-[#F4F1EA] font-light mt-1">
                The Anatomy of a Memory
              </h2>
            </div>
            <span className="font-mono text-xs text-[#93969B] tracking-widest uppercase">
              ASPECT RATIO 16:9 • VIGNETTE OVERLAY
            </span>
          </div>

          {heroPhoto && (
            <CinematicFrame
              src={heroPhoto.src}
              thumbnail={heroPhoto.thumbnail}
              alt={heroPhoto.filename}
              aspectRatio="16/9"
              figNumber="01"
              caption={heroPhoto.filename}
              meta={`${heroPhoto.width} × ${heroPhoto.height} px • ${heroPhoto.fileSizeFormatted}`}
            />
          )}
        </EditorialContainer>
      </section>

      {/* 4. Editorial Spread: Typography & Narrative Diptych */}
      <section className="py-16 sm:py-24 border-b border-white/[0.08]">
        <EditorialContainer>
          <EditorialSpread>
            <div className="lg:col-span-5 space-y-6">
              <ChapterMarker number="02" title="EDITORIAL TYPOGRAPHY" />
              
              <EditorialHeadline size="medium">
                "We did not realize we were making memories, we only knew we were having fun."
              </EditorialHeadline>

              <PullQuote author="Archive Reflection">
                Four years of shared corridors, quiet breakthroughs, and loud laughter in the face of change.
              </PullQuote>

              <EditorialText>
                Every photograph in this archive carries the weight of a moment unrepeatable. 
                Our design system eschews modern saturated web gradients in favor of an understated, 
                high-fidelity editorial layout that allows the photographs to command full presence.
              </EditorialText>

              <div className="pt-4 border-t border-white/[0.08] flex items-center gap-6 text-xs font-mono text-[#93969B]">
                <div>
                  <span className="text-[#C5BDAE] block font-semibold text-sm">73</span>
                  <span>LANDSCAPE</span>
                </div>
                <div className="w-[1px] h-6 bg-white/10" />
                <div>
                  <span className="text-[#C5BDAE] block font-semibold text-sm">18</span>
                  <span>PORTRAIT</span>
                </div>
                <div className="w-[1px] h-6 bg-white/10" />
                <div>
                  <span className="text-[#C5BDAE] block font-semibold text-sm">102</span>
                  <span>TOTAL FRAMES</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {diptychLeft && (
                <CinematicFrame
                  src={diptychLeft.src}
                  thumbnail={diptychLeft.thumbnail}
                  alt={diptychLeft.filename}
                  aspectRatio="4/3"
                  figNumber="02"
                  caption={diptychLeft.filename}
                  meta="CAMPUS ARCHIVE RECORD"
                />
              )}
            </div>
          </EditorialSpread>
        </EditorialContainer>
      </section>

      {/* 5. Asymmetrical Diptych Spread */}
      <section className="py-16 sm:py-24 border-b border-white/[0.08] bg-[#111317]/30">
        <EditorialContainer>
          <div className="mb-8">
            <EyebrowLabel>Composition 02 — Diptych</EyebrowLabel>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA] font-light mt-1">
              Parallel Perspectives
            </h2>
          </div>

          <Diptych>
            {diptychLeft && (
              <CinematicFrame
                src={diptychLeft.src}
                thumbnail={diptychLeft.thumbnail}
                alt={diptychLeft.filename}
                aspectRatio="3/2"
                figNumber="03"
                caption={diptychLeft.filename}
                meta="ARCHIVE FRAME A"
              />
            )}
            {diptychRight && (
              <CinematicFrame
                src={diptychRight.src}
                thumbnail={diptychRight.thumbnail}
                alt={diptychRight.filename}
                aspectRatio="3/2"
                figNumber="04"
                caption={diptychRight.filename}
                meta="ARCHIVE FRAME B"
              />
            )}
          </Diptych>
        </EditorialContainer>
      </section>

      {/* 6. Editorial Triptych */}
      <section className="py-16 sm:py-24 border-b border-white/[0.08]">
        <EditorialContainer>
          <div className="mb-8">
            <EyebrowLabel>Composition 03 — Triptych Sequence</EyebrowLabel>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F4F1EA] font-light mt-1">
              The Unbroken Cadence
            </h2>
          </div>

          <Triptych>
            {triptychA && (
              <CinematicFrame
                src={triptychA.src}
                thumbnail={triptychA.thumbnail}
                alt={triptychA.filename}
                aspectRatio="4/3"
                figNumber="05"
                caption={triptychA.filename}
              />
            )}
            {triptychB && (
              <CinematicFrame
                src={triptychB.src}
                thumbnail={triptychB.thumbnail}
                alt={triptychB.filename}
                aspectRatio="4/3"
                figNumber="06"
                caption={triptychB.filename}
              />
            )}
            {triptychC && (
              <CinematicFrame
                src={triptychC.src}
                thumbnail={triptychC.thumbnail}
                alt={triptychC.filename}
                aspectRatio="4/3"
                figNumber="07"
                caption={triptychC.filename}
              />
            )}
          </Triptych>
        </EditorialContainer>
      </section>

      {/* 7. Footer Mark */}
      <footer className="py-16 sm:py-24 text-center">
        <EditorialContainer>
          <EditorialDivider label="THE REWIND — VISUAL SYSTEM SPECIFICATION" />
          <div className="mt-8 space-y-2">
            <span className="font-editorial text-2xl tracking-[0.25em] text-[#F4F1EA] font-light uppercase">
              THE REWIND
            </span>
            <p className="text-xs font-mono text-[#93969B] tracking-[0.2em] uppercase">
              Designed with Cormorant Garamond, Plus Jakarta Sans, and Custom 35mm Film Grain
            </p>
          </div>
        </EditorialContainer>
      </footer>
    </div>
  )
}
