'use client'

import { useRef, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { useTransition } from '@/context/TransitionContext'

const WAVE_RIGHT = 'M 1200 0 L 1200 0 L 1200 800 L 1200 800 Z'
const WAVE_MID = 'M 600 0 C 540 120, 660 240, 576 400 C 492 560, 636 680, 600 800 L 1200 800 L 1200 0 Z'
const WAVE_MID_FLIPPED = 'M 600 0 C 660 120, 540 240, 624 400 C 708 560, 564 680, 600 800 L 0 800 L 0 0 Z'
const WAVE_FULL = 'M 0 0 L 1200 0 L 1200 800 L 0 800 Z'
const WAVE_LEFT = 'M 0 0 L 0 0 L 0 800 L 0 800 Z'

export default function WashOverlay() {
  const svgRef = useRef(null)
  const pathRef = useRef(null)
  const overlayRef = useRef(null)
  const timelineRef = useRef(null)
  const { transitioning, direction, fireMidpoint, fireComplete } = useTransition()
  const pathname = usePathname()
  const hasAnimatedRef = useRef(false)

  useEffect(() => {
    if (!transitioning || !pathRef.current || hasAnimatedRef.current) return
    hasAnimatedRef.current = true

    const path = pathRef.current
    const overlay = overlayRef.current

    if (timelineRef.current) {
      timelineRef.current.kill()
    }

    overlay.style.visibility = 'visible'

    const tl = gsap.timeline({
      onComplete: () => {
        overlay.style.visibility = 'hidden'
        hasAnimatedRef.current = false
        fireComplete()
      },
    })

    if (direction === 'in') {
      gsap.set(path, { attr: { d: WAVE_RIGHT } })
      tl.to(path, { attr: { d: WAVE_MID }, duration: 0.5, ease: 'power2.in' })
        .to(path, { attr: { d: WAVE_FULL }, duration: 0.4, ease: 'power2.out' })
        .call(() => fireMidpoint())
        .to(path, { attr: { d: WAVE_MID_FLIPPED }, duration: 0.4, ease: 'power2.in', delay: 0.15 })
        .to(path, { attr: { d: WAVE_LEFT }, duration: 0.5, ease: 'power2.out' })
    } else {
      gsap.set(path, { attr: { d: WAVE_LEFT } })
      tl.to(path, { attr: { d: WAVE_MID_FLIPPED }, duration: 0.5, ease: 'power2.in' })
        .to(path, { attr: { d: WAVE_FULL }, duration: 0.4, ease: 'power2.out' })
        .call(() => fireMidpoint())
        .to(path, { attr: { d: WAVE_MID }, duration: 0.4, ease: 'power2.in', delay: 0.15 })
        .to(path, { attr: { d: WAVE_RIGHT }, duration: 0.5, ease: 'power2.out' })
    }

    timelineRef.current = tl

    return () => {
      tl.kill()
    }
  }, [transitioning, direction, fireMidpoint, fireComplete])

  return (
    <div
      ref={overlayRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 1000,
        pointerEvents: 'none',
        visibility: 'hidden',
      }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 1200 800"
        preserveAspectRatio="none"
        style={{ width: '100%', height: '100%' }}
      >
        <path
          ref={pathRef}
          d={WAVE_RIGHT}
          fill="#1a3a5c"
        />
      </svg>
    </div>
  )
}
