import { useEffect, useState, type ReactNode } from 'react'
import SplashScreen from './SplashScreen'

/** Total splash visible time (ms) — 2.5s in the 2–3s range */
const SPLASH_MS = 2500
const FADE_MS = 450

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function AppBoot({ children }: { children: ReactNode }) {
  const [showSplash, setShowSplash] = useState(true)
  const [exiting, setExiting] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setProgress(100)
      setShowSplash(false)
      return
    }

    const start = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const elapsed = now - start
      const pct = Math.min(100, (elapsed / SPLASH_MS) * 100)
      setProgress(pct)
      if (elapsed < SPLASH_MS) {
        raf = requestAnimationFrame(tick)
      }
    }
    raf = requestAnimationFrame(tick)

    const fadeTimer = window.setTimeout(() => setExiting(true), SPLASH_MS - FADE_MS)
    const hideTimer = window.setTimeout(() => setShowSplash(false), SPLASH_MS)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(fadeTimer)
      clearTimeout(hideTimer)
    }
  }, [])

  return (
    <>
      {children}
      {showSplash && <SplashScreen exiting={exiting} progress={progress} />}
    </>
  )
}
