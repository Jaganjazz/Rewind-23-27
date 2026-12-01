import React from 'react'
import { cn } from '@/utils/cn'

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
  className?: string
}

export const EditorialHeadline: React.FC<TypographyProps & { size?: 'hero' | 'large' | 'medium' }> = ({
  children,
  size = 'large',
  className,
  ...props
}) => {
  const sizeClasses = {
    hero: 'text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] leading-[0.88] tracking-[-0.035em] font-light',
    large: 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[0.95] tracking-[-0.03em] font-light',
    medium: 'text-2xl sm:text-3xl md:text-4xl leading-[1.05] tracking-[-0.02em] font-normal',
  }

  return (
    <h1
      className={cn('font-editorial text-[#F4F1EA]', sizeClasses[size], className)}
      {...props}
    >
      {children}
    </h1>
  )
}

export const EyebrowLabel: React.FC<TypographyProps & { accent?: boolean }> = ({
  children,
  accent = false,
  className,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-block font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.28em] font-medium',
        accent ? 'text-[#C5BDAE]' : 'text-[#93969B]',
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

export const EditorialText: React.FC<TypographyProps & { lead?: boolean }> = ({
  children,
  lead = false,
  className,
  ...props
}) => {
  return (
    <p
      className={cn(
        'font-sans text-[#93969B] leading-relaxed',
        lead ? 'text-base sm:text-lg font-light text-[#F4F1EA]/90' : 'text-sm sm:text-base font-normal',
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

export const PullQuote: React.FC<TypographyProps & { author?: string }> = ({
  children,
  author,
  className,
  ...props
}) => {
  return (
    <blockquote className={cn('space-y-3 pl-4 border-l border-[#C5BDAE]/30 my-6', className)} {...props}>
      <p className="font-editorial italic text-xl sm:text-2xl lg:text-3xl text-[#F4F1EA] font-light leading-snug">
        "{children}"
      </p>
      {author && (
        <footer className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#93969B]">
          — {author}
        </footer>
      )}
    </blockquote>
  )
}

export const ChapterMarker: React.FC<{ number: string | number; title?: string; className?: string }> = ({
  number,
  title,
  className,
}) => {
  return (
    <div className={cn('flex items-center gap-3 select-none', className)}>
      <span className="text-[11px] font-mono text-[#C5BDAE] tracking-[0.2em] uppercase font-semibold">
        CHAPTER {typeof number === 'number' ? String(number).padStart(2, '0') : number}
      </span>
      {title && (
        <>
          <span className="w-6 h-[1px] bg-white/15" />
          <span className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#93969B]">
            {title}
          </span>
        </>
      )}
    </div>
  )
}

export const FigureCaption: React.FC<{ figNumber: string | number; caption?: string; meta?: string; className?: string }> = ({
  figNumber,
  caption,
  meta,
  className,
}) => {
  return (
    <div className={cn('flex items-baseline justify-between gap-4 pt-2 border-t border-white/10 text-xs text-[#93969B]', className)}>
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#C5BDAE] uppercase font-semibold">
          FIG. {typeof figNumber === 'number' ? String(figNumber).padStart(2, '0') : figNumber}
        </span>
        {caption && <span className="font-sans text-[11px] text-[#F4F1EA]/80">{caption}</span>}
      </div>
      {meta && <span className="font-mono text-[10px] text-[#93969B]/70 tracking-wider shrink-0">{meta}</span>}
    </div>
  )
}
