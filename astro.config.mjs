import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://kevintan250.github.io',
  base: '/gallery',
  output: 'static',
  trailingSlash: 'always',
  // Fetch internal pages ahead of clicks so the wash never waits on the network at full cover.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  image: {
    layout: 'constrained',
  },
})
