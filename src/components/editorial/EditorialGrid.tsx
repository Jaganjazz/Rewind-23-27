import React from 'react'
import { cn } from '@/utils/cn'

interface EditorialContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  className?: string
}

export const EditorialContainer: React.FC<EditorialContainerProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={cn('max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export const EditorialSpread: React.FC<EditorialContainerProps & { reverse?: boolean }> = ({
  children,
  reverse = false,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center py-12 sm:py-20 border-b border-white/[0.08]',
        reverse && 'lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const Diptych: React.FC<EditorialContainerProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 py-10 border-b border-white/[0.08]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const Triptych: React.FC<EditorialContainerProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 py-10 border-b border-white/[0.08]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const EditorialDivider: React.FC<{ label?: string; className?: string }> = ({
  label,
  className,
}) => {
  return (
    <div className={cn('relative w-full my-12 sm:my-20 flex items-center justify-between border-t border-white/[0.12]', className)}>
      {label && (
        <span className="absolute -top-2.5 left-0 bg-[#08090B] pr-4 text-[10px] font-mono tracking-[0.25em] text-[#C5BDAE] uppercase">
          {label}
        </span>
      )}
    </div>
  )
}
