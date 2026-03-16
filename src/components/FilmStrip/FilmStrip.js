'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useTransition } from '@/context/TransitionContext'
import styles from './FilmStrip.module.css'

gsap.registerPlugin(ScrollTrigger)

export default function FilmStrip({ collection, index }) {
  const stripRef = useRef(null)
  const titleRef = useRef(null)
  const framesRef = useRef([])
  const hoverTl = useRef(null)
  const { transitionTo } = useTransition()

  useGSAP(() => {
    const strip = stripRef.current
    if (!strip) return

    // Scroll entrance animation
    gsap.fromTo(strip,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: strip,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    )

    // Stagger frames
    framesRef.current.forEach((frame, i) => {
      if (!frame) return
      gsap.fromTo(frame,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          delay: i * 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: strip,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      )
    })

    // Hover timeline
    const tl = gsap.timeline({ paused: true })
    tl.to(strip, { filter: 'none', duration: 0.5, ease: 'power2.out' })
      .to(strip, { z: 40, boxShadow: '0 20px 60px rgba(0,0,0,0.4)', duration: 0.4, ease: 'power2.out' }, 0)
      .to(titleRef.current, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.15)

    hoverTl.current = tl

    const onEnter = () => tl.play()
    const onLeave = () => tl.reverse()

    strip.addEventListener('mouseenter', onEnter)
    strip.addEventListener('mouseleave', onLeave)

    return () => {
      strip.removeEventListener('mouseenter', onEnter)
      strip.removeEventListener('mouseleave', onLeave)
    }
  }, { scope: stripRef })

  const handleClick = () => {
    transitionTo(collection.id)
  }

  const sprockets = Array.from({ length: 19 }, (_, i) => (
    <div key={i} className={styles.sprocket} />
  ))

  return (
    <div className={styles.wrapper} style={{ perspective: '800px' }}>
      <div
        ref={stripRef}
        className={styles.strip}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      >
        <div className={styles.sprocketRow}>{sprockets}</div>
        <div className={styles.frames}>
          {collection.filmstrip.map((src, i) => (
            <div
              key={i}
              ref={(el) => (framesRef.current[i] = el)}
              className={styles.frame}
            >
              <img src={src} alt={`${collection.title} frame ${i + 1}`} />
            </div>
          ))}
        </div>
        <div className={styles.sprocketRow}>{sprockets}</div>
      </div>
      <div ref={titleRef} className={styles.title}>
        {collection.title}
      </div>
    </div>
  )
}
