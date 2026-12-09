import React, { useId } from 'react'
import creatorJaganImg from '@/assets/creator-jagan.jpg'

interface MaskingTapeCornerProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  uid: string
}

const TAPE_STYLES: Record<MaskingTapeCornerProps['position'], string> = {
  'top-left': '-top-3 -left-3 -rotate-[42deg]',
  'top-right': '-top-3 -right-3 rotate-[38deg]',
  'bottom-left': '-bottom-3 -left-3 rotate-[40deg]',
  'bottom-right': '-bottom-3 -right-3 -rotate-[44deg]',
}

const MaskingTapeCorner: React.FC<MaskingTapeCornerProps> = ({ position, uid }) => {
  const gradId = `tape-${uid}-${position}`
  return (
    <svg
      viewBox="0 0 64 26"
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 w-8 h-3.5 sm:w-11 sm:h-[18px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] ${TAPE_STYLES[position]}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D6C99E" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#B8AC7E" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#9E9368" stopOpacity="0.88" />
        </linearGradient>
      </defs>
      {/* Organic torn-edge masking tape strip (solid base + gradient for WebView compatibility) */}
      <path
        d="M3,3 L18,1 L35,2.5 L51,1 L61,3.5 L59,9 L62,15 L58.5,22 L44,24 L27,22.5 L12,24.5 L2,21.5 L4.5,14 L1.5,8 Z"
        fill="#C3B686"
        fillOpacity="0.82"
      />
      <path
        d="M3,3 L18,1 L35,2.5 L51,1 L61,3.5 L59,9 L62,15 L58.5,22 L44,24 L27,22.5 L12,24.5 L2,21.5 L4.5,14 L1.5,8 Z"
        fill={`url(#${gradId})`}
        stroke="rgba(255,248,220,0.28)"
        strokeWidth="0.7"
      />
      {/* Subtle crepe-paper diagonal texture lines */}
      <path
        d="M10,5 L14,20 M22,4 L26,21 M36,4 L40,21 M48,5 L52,20"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="0.8"
      />
    </svg>
  )
}

export const CreatorCredit: React.FC<{ className?: string }> = ({ className = '' }) => {
  const rawUid = useId()
  const safeUid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '') || 'credit'

  return (
    <div
      className={`w-full flex flex-row items-center justify-center gap-3 sm:gap-8 px-1 ${className}`}
    >
      {/* Left: Bold Credits Typography */}
      <div className="min-w-0 text-left sm:text-right">
        <p className="font-editorial text-[13px] sm:text-xl tracking-[0.04em] sm:tracking-[0.12em] text-[#F4F1EA] font-bold leading-snug">
          Created and crafted by{' '}
          <span className="inline-block text-[#C5BDAE] font-bold tracking-[0.12em] sm:tracking-[0.18em]">
            JAGAN S
          </span>
        </p>
      </div>

      {/* Right: Compact Plastered Corner-Taped Photo Frame */}
      <div className="relative p-3 shrink-0 overflow-visible">
        <div className="relative w-[76px] h-[79px] sm:w-[112px] sm:h-[116px] bg-[#F4F1EA] p-[3px] shadow-[0_12px_30px_rgba(0,0,0,0.85)] ring-1 ring-white/30 overflow-visible transition-transform duration-300 hover:scale-[1.03]">
          {/* Four Torn Masking-Tape ("Plaster") Corners */}
          <MaskingTapeCorner position="top-left" uid={safeUid} />
          <MaskingTapeCorner position="top-right" uid={safeUid} />
          <MaskingTapeCorner position="bottom-left" uid={safeUid} />
          <MaskingTapeCorner position="bottom-right" uid={safeUid} />

          {/* Crisp Framed Portrait */}
          <div className="relative w-full h-full overflow-hidden bg-[#111317]">
            <img
              src={creatorJaganImg}
              alt="JAGAN S"
              width={909}
              height={941}
              loading="eager"
              decoding="async"
              className="block w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
