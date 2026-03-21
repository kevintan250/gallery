import { collections } from '@/data/collections'
import CollectionPageClient from './CollectionPageClient'

export function generateStaticParams() {
  return collections.map((c) => ({ id: c.id }))
}

export default function CollectionPage({ params }) {
  return <CollectionPageClient id={params.id} />
}
