'use client'

import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { Draggable } from 'gsap/dist/Draggable'
import { InertiaPlugin } from 'gsap/dist/InertiaPlugin'
import styles from './FilmStrip.module.css'

gsap.registerPlugin(Draggable, InertiaPlugin)

export interface FilmStripProps {
  title: string
  images: string[]
  href?: string
  onClick?: () => void
}

export default function FilmStrip({ title, images, href, onClick }: FilmStripProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const dragStartPos = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!stripRef.current || !containerRef.current) return

    const strip = stripRef.current

    const draggable = Draggable.create(strip, {
      type: 'x,y',
      inertia: true,
      onDragStart: function () {
        dragStartPos.current = { x: this.x, y: this.y }
        setIsDragging(false)
      },
      onDrag: function () {
        // Consider it a drag if moved more than 5px in any direction
        const dx = Math.abs(this.x - dragStartPos.current.x)
        const dy = Math.abs(this.y - dragStartPos.current.y)
        if (dx > 5 || dy > 5) {
          setIsDragging(true)
        }
      },
      onDragEnd: function () {
        // Reset dragging state after a short delay
        setTimeout(() => setIsDragging(false), 100)
      },
    })[0]

    return () => {
      draggable.kill()
    }
  }, [images])

  const handleClick = () => {
    if (isDragging) return

    if (onClick) {
      onClick()
    } else if (href) {
      window.location.href = href
    }
  }

  return (
    <div className={styles.container} ref={containerRef}>
      <div className={styles.titleBar}>
        <h3 className={styles.title}>{title}</h3>
      </div>
      <div
        className={styles.strip}
        ref={stripRef}
        onClick={handleClick}
      >
        {images.length > 0 ? (
          images.map((image, index) => (
            <div key={index} className={styles.frame}>
              <img src={image} alt={`${title} - ${index + 1}`} className={styles.image} />
              <div className={styles.sprocketHoles}>
                <div className={styles.hole} />
                <div className={styles.hole} />
              </div>
            </div>
          ))
        ) : (
          // Placeholder frames when no images
          Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className={styles.frame}>
              <div className={styles.placeholder} />
              <div className={styles.sprocketHoles}>
                <div className={styles.hole} />
                <div className={styles.hole} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
