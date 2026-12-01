import React, { createContext, useContext } from 'react'
import { useLenis } from '@/hooks/useLenis'
import type Lenis from 'lenis'

interface SmoothScrollContextValue {
  lenisRef: React.RefObject<Lenis | null>
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null)

export function useSmoothScroll() {
  const context = useContext(SmoothScrollContext)
  return context?.lenisRef ?? null
}

export interface SmoothScrollProviderProps {
  children: React.ReactNode
}

export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({ children }) => {
  const lenisRef = useLenis()

  return (
    <SmoothScrollContext.Provider value={{ lenisRef }}>
      {children}
    </SmoothScrollContext.Provider>
  )
}
