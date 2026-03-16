'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useParams } from 'next/navigation'
import { collections } from '@/data/collections'
import Lightbox from '@/components/Lightbox/Lightbox'

const CollectionCanvas = dynamic(
  () => import('@/components/CollectionCanvas/CollectionCanvas'),
  { ssr: false }
)

export default function CollectionPage() {
  const params = useParams()
  const collection = collections.find(c => c.id === params.id)
  const [lightboxImage, setLightboxImage] = useState(null)

  if (!collection) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'var(--paper-warm)',
        color: '#1a1a1a',
        fontFamily: 'var(--font-display)',
      }}>
        Collection not found
      </div>
    )
  }

  return (
    <div style={{ background: 'var(--paper-warm)', minHeight: '100vh' }}>
      <CollectionCanvas
        collection={collection}
        onImageClick={(img) => setLightboxImage(img)}
      />
      {lightboxImage && (
        <Lightbox
          image={lightboxImage}
          onClose={() => setLightboxImage(null)}
        />
      )}
    </div>
  )
}
