import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const nonempty = z.string().trim().min(1)

const studies = defineCollection({
  loader: glob({ base: './src/content/collections', pattern: '*.json' }),
  schema: z.object({
    title: nonempty,
    description: nonempty,
    note: nonempty,
    order: z.number().int().min(1),
    sample: z.boolean().default(false),
    draft: z.boolean().default(false),
    photos: z.array(z.object({
      src: z.string().regex(/^\/src\/assets\/photos\/[^.].+\.(jpe?g|png|webp|avif)$/i),
      alt: nonempty,
      caption: nonempty,
    })).min(1),
  }),
})

const settings = defineCollection({
  loader: glob({ base: './src/content/settings', pattern: '*.json' }),
  schema: z.object({
    brand: nonempty,
    title: nonempty,
    description: nonempty,
    heroLineOne: nonempty,
    heroLineTwo: nonempty,
    introduction: nonempty,
    about: z.string().default(''),
    email: z.union([z.literal(''), z.email()]).default(''),
  }),
})

export const collections = { collections: studies, settings }
