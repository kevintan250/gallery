'use client'

import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './page.module.css'
import FilmStrip from '@/components/FilmStrip'

gsap.registerPlugin(ScrollTrigger)

// Sample collections data - replace with your actual images
const collections = [
  {
    id: 'gallery',
    title: 'Gallery',
    href: '/gallery',
    images: [
      '/images/sample1.jpg',
      '/images/sample2.jpg',
      '/images/sample3.jpg',
      '/images/sample4.jpg',
      '/images/sample5.jpg',
    ],
  },
  {
    id: 'collection2',
    title: 'Collection 2',
    href: '/gallery',
    images: [], // Empty for now - will show placeholders
  },
  {
    id: 'collection3',
    title: 'Collection 3',
    href: '/gallery',
    images: [], // Empty for now - will show placeholders
  },
]

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null)
  const itemsRef = useRef<HTMLDivElement[]>([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate items on scroll
      itemsRef.current.forEach((item, index) => {
        gsap.from(item, {
          opacity: 0,
          y: 50,
          duration: 0.8,
          delay: index * 0.1,
          scrollTrigger: {
            trigger: item,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <main className={styles.main} ref={containerRef}>
      <section className={styles.section}>
        <h2>Featured Collections</h2>
        <div className={styles.grid}>
          {collections.map((collection, index) => (
            <div
              key={collection.id}
              ref={(el) => {
                if (el) itemsRef.current[index] = el
              }}
            >
              <FilmStrip
                title={collection.title}
                images={collection.images}
                href={collection.href}
              />
            </div>
          ))}
        </div>
      </section>

      <section id="about" className={styles.section}>
        <h2>About</h2>
        <p>
          Welcome to our gallery. We curate and showcase beautiful collections
          of art and photography. Our mission is to bring creative works to
          audiences around the world.
        </p>
      </section>
    </main>
  )
}
