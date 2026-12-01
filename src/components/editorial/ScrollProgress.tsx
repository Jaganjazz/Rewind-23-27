import React, { useEffect, useState } from 'react'

export const ScrollProgress: React.FC = () => {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100
        setProgress(Math.min(100, Math.max(0, currentProgress)))
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[2px] z-50 pointer-events-none bg-white/[0.04]"
    >
      <div
        className="h-full bg-gradient-to-r from-[#C5BDAE]/60 via-[#C5BDAE] to-[#F4F1EA] transition-all duration-150 ease-out shadow-[0_0_10px_rgba(197,189,174,0.4)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
