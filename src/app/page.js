'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { useGSAP } from '@gsap/react'
import { collections } from '@/data/collections'
import { useTransition } from '@/context/TransitionContext'
import FilmStrip from '@/components/FilmStrip/FilmStrip'
import CyanotypeDecor from '@/components/CyanotypeDecor/CyanotypeDecor'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

export default function HomePage() {
  const wrapperRef = useRef(null)
  const contentRef = useRef(null)
  const smootherRef = useRef(null)
  const { scrollPositionRef } = useTransition()

  useGSAP(() => {
    const wrapper = wrapperRef.current
    const content = contentRef.current
    if (!wrapper || !content) return

    // Kill any existing ScrollSmoother to avoid conflicts
    ScrollSmoother.get()?.kill()
    ScrollTrigger.getAll().forEach(t => t.kill())

    smootherRef.current = ScrollSmoother.create({
      wrapper,
      content,
      smooth: 1.2,
      effects: true,
    })

    // Restore scroll position if returning from a collection
    if (scrollPositionRef.current > 0) {
      smootherRef.current.scrollTo(scrollPositionRef.current, false)
      scrollPositionRef.current = 0
    }

    return () => {
      smootherRef.current?.kill()
      smootherRef.current = null
    }
  }, { scope: wrapperRef })

  // Save scroll position before navigating away
  useEffect(() => {
    return () => {
      if (smootherRef.current) {
        try {
          scrollPositionRef.current = smootherRef.current.scrollTop()
        } catch (e) {
          // ScrollSmoother may already be destroyed
        }
      }
    }
  }, [scrollPositionRef])

  return (
    <div ref={wrapperRef} id="smooth-wrapper">
      <div ref={contentRef} id="smooth-content">
        <div style={{
          position: 'relative',
          minHeight: '100vh',
          paddingTop: '15vh',
          paddingBottom: '15vh',
        }}>
          <CyanotypeDecor />

          <div style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '120px',
          }}>
            {collections.map((collection, i) => (
              <FilmStrip
                key={collection.id}
                collection={collection}
                index={i}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
