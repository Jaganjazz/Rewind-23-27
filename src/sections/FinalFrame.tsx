import React, { useEffect, useRef, useState } from 'react'
import { gsap } from '@/animations/gsap'
import { prefersReducedMotion } from '@/animations/motion'
import { EditorialContainer } from '@/components/editorial/EditorialGrid'
import { AudioPlayerWidget } from '@/components/audio/AudioPlayerWidget'
import { RotateCcw, Heart, Sparkles, Film } from 'lucide-react'

interface FinalFrameProps {
  onReplayClick?: () => void
}

export const FinalFrame: React.FC<FinalFrameProps> = ({ onReplayClick }) => {
  const sectionRef = useRef<HTMLDivElement>(null)
  const textContainerRef = useRef<HTMLDivElement>(null)
  const imageFrameRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLDivElement>(null)

  const [imageLoaded, setImageLoaded] = useState(false)

  // Grand Closing Group Photograph: College staircase celebration in traditional attire (5712x3213 px, 9.35 MB)
  const closingPhotoSrc = '/images/memories/SAVE_20260907_210537.jpg'
  const closingThumbSrc = '/images/thumbnails/SAVE_20260907_210537.jpg'

  useEffect(() => {
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      // 1. Text reveals
      if (textContainerRef.current) {
        gsap.from(textContainerRef.current.querySelectorAll('.final-reveal'), {
          y: 40,
          opacity: 0,
          stagger: 0.15,
          duration: 1.4,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: textContainerRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        })
      }

      // 2. Final image blur-to-focus reveal & subtle parallax
      if (imageFrameRef.current) {
        const img = imageFrameRef.current.querySelector('img')
        if (img) {
          gsap.fromTo(
            img,
            {
              filter: 'blur(16px)',
              scale: 1.08,
              opacity: 0.3,
            },
            {
              filter: 'blur(0px)',
              scale: 1.0,
              opacity: 1,
              duration: 2.2,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: imageFrameRef.current,
                start: 'top 75%',
                toggleActions: 'play none none none',
              },
            }
          )

          gsap.to(img, {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: imageFrameRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          })
        }
      }

      // 3. Footer fade
      if (footerRef.current) {
        gsap.from(footerRef.current, {
          opacity: 0,
          y: 20,
          duration: 1.0,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleReplay = () => {
    if (onReplayClick) {
      onReplayClick()
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section
      ref={sectionRef}
      id="final-frame"
      className="relative py-28 sm:py-36 lg:py-44 bg-[#08090B] text-[#F4F1EA] overflow-hidden select-none"
    >
      <EditorialContainer>
        {/* Section Pill Marker */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C5BDAE]/30 bg-[#111317] text-[#C5BDAE] text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em]">
            <Sparkles className="w-3.5 h-3.5 text-[#C5BDAE]" />
            THE FINAL SEQUENCE • EPILOGUE
          </div>
        </div>

        {/* 1. Main Headline & Emotional Message */}
        <div ref={textContainerRef} className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-8 mb-16 sm:mb-20">
          <h2 className="final-reveal font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-light text-[#F4F1EA] leading-[0.88] tracking-[-0.035em]">
            FOUR YEARS DOWN.
            <br />
            <span className="text-[#C5BDAE]">A LIFETIME TO GO.</span>
          </h2>

          <div className="final-reveal max-w-2xl mx-auto pt-2">
            <p className="font-editorial italic text-xl sm:text-2xl md:text-3xl text-[#F4F1EA]/90 font-light leading-relaxed">
              "We came here as individuals. We leave with stories, memories, and people who will always be a part of our journey."
            </p>
          </div>

          <div className="final-reveal w-16 h-[1px] bg-[#C5BDAE]/60 mx-auto" />
        </div>

        {/* 2. Cinematic Closing Group Photograph Spread */}
        <div
          ref={imageFrameRef}
          className="relative max-w-6xl mx-auto overflow-hidden bg-[#111317] border border-white/[0.12] shadow-2xl mb-16 sm:mb-20"
        >
          <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-[#08090B]">
            <img
              src={imageLoaded ? closingPhotoSrc : closingThumbSrc}
              alt="The Rewind — Final Group Celebration Photograph"
              onLoad={() => setImageLoaded(true)}
              className="w-full h-full object-cover object-center filter contrast-[1.04] brightness-[0.94]"
            />

            {/* Deep Vignette & Dark Atmospheric Edge Overlays */}
            <div className="absolute inset-0 vignette-cinematic opacity-65 pointer-events-none" />
            <div className="absolute inset-0 bg-[#C5BDAE]/[0.03] mix-blend-color pointer-events-none" />

            {/* Corner Notations */}
            <div className="absolute top-3 left-3 sm:top-5 sm:left-5 pointer-events-none">
              <span className="px-2.5 py-1 rounded bg-[#08090B]/85 backdrop-blur-md border border-[#C5BDAE]/30 text-[#C5BDAE] text-[10px] font-mono tracking-widest uppercase">
                THE FINAL FRAME • REEL 04
              </span>
            </div>

            <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 pointer-events-none text-[10px] font-mono text-white/70 bg-[#08090B]/85 backdrop-blur-md px-2.5 py-1 rounded border border-white/10 hidden sm:block">
              5712 × 3213 PX • ORIGINAL MASTER
            </div>
          </div>

          {/* Photo Caption Bar */}
          <div className="p-3.5 sm:p-4 bg-[#08090B] border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#93969B]">
            <div className="flex items-center gap-2">
              <Film className="w-3.5 h-3.5 text-[#C5BDAE]" />
              <span className="text-[#F4F1EA] font-sans">Departmental Milestone Assembly</span>
            </div>
            <span>SAVE_20260907_210537.jpg</span>
          </div>
        </div>

        {/* 3. Audio Player Widget (Nanban Theme) */}
        <div className="max-w-xl mx-auto mb-16 sm:mb-20">
          <AudioPlayerWidget />
        </div>

        {/* 4. Final Text & Replay Button */}
        <div ref={footerRef} className="max-w-2xl mx-auto text-center space-y-8">
          <div className="space-y-2">
            <p className="font-editorial text-2xl sm:text-3xl tracking-[0.15em] text-[#F4F1EA] font-light uppercase">
              END OF REWIND.
            </p>
            <p className="font-editorial text-lg sm:text-xl tracking-[0.2em] text-[#C5BDAE] font-light uppercase">
              NOT THE END OF OUR STORY.
            </p>
          </div>

          {/* Replay The Journey Button */}
          <div>
            <button
              type="button"
              onClick={handleReplay}
              className="group inline-flex items-center gap-3 px-6 py-3 rounded-full border border-[#C5BDAE]/50 hover:border-[#C5BDAE] bg-[#111317]/80 hover:bg-[#111317] text-[#F4F1EA] text-xs font-mono tracking-[0.25em] uppercase transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-[#C5BDAE]/10 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#C5BDAE] transition-transform duration-500 group-hover:-rotate-180" />
              <span>REPLAY THE JOURNEY</span>
            </button>
          </div>

          {/* Gratitude & Credits */}
          <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#93969B]/70">
            <span className="flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              DEDICATED TO EVERY FRIENDSHIP OF 2023 — 2027
            </span>
            <span>102 FRAMES • ONE UNBROKEN BOND</span>
          </div>
        </div>
      </EditorialContainer>
    </section>
  )
}
