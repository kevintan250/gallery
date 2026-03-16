'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { decorations } from '@/data/decorations'
import styles from './CyanotypeDecor.module.css'

gsap.registerPlugin(ScrollTrigger)

export default function CyanotypeDecor() {
  const containerRef = useRef(null)
  const itemRefs = useRef([])

  useGSAP(() => {
    itemRefs.current.forEach((el, i) => {
      if (!el) return
      const speed = decorations[i]?.parallaxSpeed || 0.3

      gsap.to(el, {
        y: () => speed * -120,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    })
  }, { scope: containerRef })

  return (
    <div ref={containerRef} className={styles.container}>
      {decorations.map((decor, i) => (
        <img
          key={i}
          ref={(el) => (itemRefs.current[i] = el)}
          src={decor.src}
          alt=""
          className={styles.decor}
          style={{
            left: decor.x,
            top: decor.y,
            transform: `scale(${decor.scale}) rotate(${decor.rotation}deg)`,
          }}
        />
      ))}
    </div>
  )
}
