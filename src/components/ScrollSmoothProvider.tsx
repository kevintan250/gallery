'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { ScrollSmoother } from 'gsap/dist/ScrollSmoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

export default function ScrollSmoothProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    const smoother = ScrollSmoother.create({
      smooth: 1,
      effects: true,
      normalizeScroll: false,
      smoothTouch: 0.1,
    })

    return () => {
      smoother.kill()
    }
  }, [])

  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">{children}</div>
    </div>
  )
}
