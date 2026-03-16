'use client'

import { useRef, useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { useTransition } from '@/context/TransitionContext'
import { collections } from '@/data/collections'
import styles from './DynamicIsland.module.css'

export default function DynamicIsland() {
  const pathname = usePathname()
  const { transitionTo, transitionBack } = useTransition()
  const [expanded, setExpanded] = useState(false)
  const islandRef = useRef(null)
  const menuRef = useRef(null)
  const isCollection = pathname.startsWith('/collection/')
  const collectionId = isCollection ? pathname.split('/').pop() : null
  const currentCollection = collections.find(c => c.id === collectionId)

  useEffect(() => {
    setExpanded(false)
  }, [pathname])

  useEffect(() => {
    if (!menuRef.current) return
    if (expanded) {
      gsap.fromTo(menuRef.current,
        { height: 0, opacity: 0 },
        { height: 'auto', opacity: 1, duration: 0.35, ease: 'power2.out' }
      )
    } else {
      gsap.to(menuRef.current, {
        height: 0, opacity: 0, duration: 0.25, ease: 'power2.in',
      })
    }
  }, [expanded])

  // Close on click outside
  useEffect(() => {
    if (!expanded) return
    const handler = (e) => {
      if (islandRef.current && !islandRef.current.contains(e.target)) {
        setExpanded(false)
      }
    }
    document.addEventListener('pointerdown', handler)
    return () => document.removeEventListener('pointerdown', handler)
  }, [expanded])

  const handleCollectionClick = (id) => {
    setExpanded(false)
    transitionTo(id)
  }

  return (
    <div
      ref={islandRef}
      className={`${styles.island} ${isCollection ? styles.collectionMode : ''}`}
    >
      <div className={styles.pill}>
        {isCollection ? (
          <>
            <button className={styles.backBtn} onClick={() => transitionBack()}>
              ←
            </button>
            <span className={styles.title}>
              {currentCollection?.title || 'Collection'}
            </span>
          </>
        ) : (
          <button
            className={styles.hamburger}
            onClick={() => setExpanded(!expanded)}
            aria-label="Menu"
          >
            <span /><span /><span />
          </button>
        )}
      </div>

      {!isCollection && (
        <div ref={menuRef} className={styles.menu}>
          {collections.map((c) => (
            <button
              key={c.id}
              className={styles.menuItem}
              onClick={() => handleCollectionClick(c.id)}
            >
              {c.title}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
