import { useEffect, useState } from 'react'

/**
 * Returns responsive masonry column count: 2 crisp columns on mobile/tablet, 3 or 4 on desktop.
 */
export function useMasonryColumnCount(desktopCols: 3 | 4 = 3): number {
  const [cols, setCols] = useState<number>(() => {
    if (typeof window === 'undefined') return desktopCols
    if (window.innerWidth >= 1024) return desktopCols
    return 2
  })

  useEffect(() => {
    const update = () => {
      if (window.innerWidth >= 1024) {
        setCols(desktopCols)
      } else {
        setCols(2)
      }
    }

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [desktopCols])

  return cols
}
