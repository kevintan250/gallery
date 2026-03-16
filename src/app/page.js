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
    smootherRef.current = ScrollSmoother.create({
      wrapper: wrapperRef.current,
      content: contentRef.current,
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
    }
  }, { scope: wrapperRef })

  // Save scroll position before navigating away
  useEffect(() => {
    return () => {
      if (smootherRef.current) {
        scrollPositionRef.current = smootherRef.current.scrollTop()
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
