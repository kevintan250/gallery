import { getCollection, getEntry } from 'astro:content'
import type { ImageMetadata } from 'astro'

const photos = import.meta.glob<ImageMetadata>(
  '/src/assets/photos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' },
)

export function photoSource(path: string): ImageMetadata {
  const photo = photos[path]
  if (!photo) {
    throw new Error(`Photograph not found: ${path}. Upload it to src/assets/photos in Pages CMS.`)
  }
  return photo
}

export async function publishedCollections() {
  const entries = await getCollection('collections', ({ data }) => !data.draft)
  for (const entry of entries) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)) {
      throw new Error(`Invalid collection filename "${entry.id}". Use lowercase words separated by hyphens.`)
    }
    entry.data.photos.forEach((photo) => photoSource(photo.src))
  }
  return entries.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id))
}

export async function siteSettings() {
  const entry = await getEntry('settings', 'site')
  if (!entry) throw new Error('Missing portfolio settings: src/content/settings/site.json')
  return entry.data
}
