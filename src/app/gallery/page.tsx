'use client'

import { useRef, useEffect } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import styles from './page.module.css'

export default function GalleryPage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const galleryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate header in
      gsap.from(headerRef.current, {
        opacity: 0,
        y: -30,
        duration: 0.6,
      })

      // Animate gallery items in
      const items = galleryRef.current?.querySelectorAll(`.${styles.galleryItem}`)
      if (items) {
        gsap.from(items, {
          opacity: 0,
          scale: 0.8,
          duration: 0.6,
          stagger: 0.05,
          delay: 0.2,
        })
      }
    }, containerRef)

    return () => ctx.revert()
  }, [])

  // Placeholder gallery images
  const images = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    title: `Image ${i + 1}`,
  }))

  return (
    <main className={styles.main} ref={containerRef}>
      <div className={styles.header} ref={headerRef}>
        <Link href="/" className={styles.backButton}>
          ← Back
        </Link>
        <h1 className={styles.title}>Gallery</h1>
      </div>

      <div className={styles.container}>
        <div className={styles.gallery} ref={galleryRef}>
          {images.map((image) => (
            <div key={image.id} className={styles.galleryItem}>
              <div className={styles.imagePlaceholder}>
                <span>{image.title}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
