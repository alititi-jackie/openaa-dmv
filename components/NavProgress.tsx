'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Top navigation loading progress bar (same spec as openaa.com):
 * - 3px high, fixed, full width, pointer-events none, topmost layer.
 * - Track: rgba(26,115,232,0.15); inner bar: solid #1a73e8.
 * - Starts on clicks of same-origin in-site links (excluding target=_blank,
 *   download, mailto:/tel:, pure anchors / same-page links).
 * - Inner bar animates purely via CSS transition
 *   `width 5s cubic-bezier(0.1, 0.6, 0.2, 1)` from 0 to 70%;
 *   JS only toggles the shown state, no stepped timers.
 * - This is a static-export multi-page site (full page loads between pages):
 *   the landing page never completes/fades the bar — the old page unloading
 *   ends it, and a fresh page shows no bar. No sessionStorage marker.
 * - 10s fallback auto-hide; reset on pageshow (bfcache);
 *   disabled entirely under prefers-reduced-motion.
 * All colors/sizes are inline styles with explicit CSS values so no global
 * rule (e.g. the unlayered `a { color: inherit }`) or Tailwind class can
 * override them.
 */
export default function NavProgress() {
  const trackRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  // Most page moves here are full page loads (the old page unloading ends the
  // bar, and a fresh page mounts it hidden). For the few client-side (soft)
  // navigations via next/link, the layout persists — hide the bar as soon as
  // the new route lands, without completing or fading it.
  useEffect(() => {
    const track = trackRef.current
    const bar = barRef.current
    if (!track || !bar) return
    bar.style.transition = 'none'
    bar.style.width = '0%'
    track.style.opacity = '0'
  }, [pathname])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const track = trackRef.current
    const bar = barRef.current
    if (!track || !bar) return

    let hideTimer: number | undefined

    const reset = () => {
      if (hideTimer !== undefined) {
        window.clearTimeout(hideTimer)
        hideTimer = undefined
      }
      bar.style.transition = 'none'
      bar.style.width = '0%'
      track.style.opacity = '0'
    }

    const start = () => {
      if (hideTimer !== undefined) window.clearTimeout(hideTimer)
      track.style.opacity = '1'
      bar.style.transition = 'none'
      bar.style.width = '0%'
      // Force reflow so the transition below animates from 0.
      void bar.offsetWidth
      bar.style.transition = 'width 5s cubic-bezier(0.1, 0.6, 0.2, 1)'
      bar.style.width = '70%'
      hideTimer = window.setTimeout(reset, 10000)
    }

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target as Element | null
      const anchor = target?.closest?.('a')
      if (!anchor) return
      if (anchor.target && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return
      const rawHref = anchor.getAttribute('href')
      if (!rawHref || rawHref.startsWith('#')) return
      let url: URL
      try {
        url = new URL(anchor.href, window.location.href)
      } catch {
        return
      }
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return
      if (url.origin !== window.location.origin) return
      // Pure anchor / same-page link: same path + query, only hash may differ.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      start()
    }

    const onPageShow = () => reset()

    // Capture phase: next/link calls preventDefault() on click before a
    // bubble-phase document listener would run, so listen on the way down.
    document.addEventListener('click', onClick, true)
    window.addEventListener('pageshow', onPageShow)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('pageshow', onPageShow)
      if (hideTimer !== undefined) window.clearTimeout(hideTimer)
    }
  }, [])

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '3px',
        backgroundColor: 'rgba(26,115,232,0.15)',
        zIndex: 99999,
        pointerEvents: 'none',
        opacity: 0,
      }}
    >
      <div
        ref={barRef}
        style={{
          height: '100%',
          width: '0%',
          backgroundColor: '#1a73e8',
        }}
      />
    </div>
  )
}
