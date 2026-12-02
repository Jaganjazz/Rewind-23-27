import { useEffect, useState } from 'react'

/**
 * Returns responsive masonry column count matching desktop/tablet/mobile breakpoints.
 */
export function useMasonryColumnCount(desktopCols: 3 | 4 = 3): number {
  const [cols, setCols] = useState<number>(() => {
    if (typeof window === 'undefined') return desktopCols
    if (window.innerWidth >= 1024) return desktopCols
    if (window.innerWidth >= 640) return 2
    return 1
  })

  useEffect(() => {
    const update = () => {
      if (window.innerWidth >= 1024) {
        setCols(desktopCols)
      } else if (window.innerWidth >= 640) {
        setCols(2)
      } else {
        setCols(1)
      }
    }

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [desktopCols])

  return cols
}
