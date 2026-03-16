'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import styles from './Lightbox.module.css'

export default function Lightbox({ image, onClose }) {
  const overlayRef = useRef(null)
  const imgRef = useRef(null)

  useEffect(() => {
    const overlay = overlayRef.current
    const img = imgRef.current

    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' })
    gsap.fromTo(img, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'power2.out' })

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleClose = () => {
    const overlay = overlayRef.current
    const img = imgRef.current
    gsap.to(overlay, { opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: onClose })
    gsap.to(img, { scale: 0.95, opacity: 0, duration: 0.25, ease: 'power2.in' })
  }

  return (
    <div ref={overlayRef} className={styles.overlay} onClick={handleClose}>
      <button className={styles.closeBtn} onClick={handleClose}>×</button>
      <div className={styles.content} onClick={(e) => e.stopPropagation()}>
        <img
          ref={imgRef}
          src={image.src}
          alt={image.caption || ''}
          className={styles.image}
        />
        {image.caption && (
          <p className={styles.caption}>{image.caption}</p>
        )}
      </div>
    </div>
  )
}
