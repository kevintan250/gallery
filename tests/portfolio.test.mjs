import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

const output = new URL('../dist/', import.meta.url)
const read = (path) => readFileSync(new URL(path, output), 'utf8')
const entries = readdirSync(new URL('../src/content/collections/', import.meta.url))
  .filter((name) => name.endsWith('.json'))
  .map((name) => ({
    id: name.replace(/\.json$/, ''),
    ...JSON.parse(readFileSync(new URL(`../src/content/collections/${name}`, import.meta.url), 'utf8')),
  }))
const published = entries.filter((entry) => !entry.draft)

function htmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? htmlFiles(path) : path.endsWith('.html') ? [path] : []
  })
}

test('published collections have linked static routes; drafts are excluded', () => {
  const home = read('index.html')
  const sitemap = read('sitemap.xml')
  for (const entry of entries) {
    const route = `/gallery/collection/${entry.id}/`
    assert.equal(home.includes(`href="${route}"`), !entry.draft, entry.id)
    assert.equal(sitemap.includes(`https://kevintan250.github.io${route}`), !entry.draft, entry.id)
    if (!entry.draft) assert.ok(existsSync(new URL(`collection/${entry.id}/index.html`, output)), entry.id)
  }
})

test('gallery markup preserves no-JavaScript image links, descriptions and modal controls', () => {
  for (const entry of published) {
    const html = read(`collection/${entry.id}/index.html`)
    const links = [...html.matchAll(/<a\b[^>]*data-photo\b[^>]*>/g)].map(([tag]) => tag)
    assert.equal(links.length, entry.photos.length, entry.id)
    links.forEach((tag) => {
      assert.match(tag, /href="\/gallery\/_astro\/[^"]+\.webp"/)
      assert.match(tag, /data-alt="[^"]+"/)
      assert.match(tag, /data-width="[1-9]\d*"/)
      assert.match(tag, /data-height="[1-9]\d*"/)
    })
    assert.match(html, /<dialog[^>]+aria-labelledby="lightbox-title"/)
    assert.match(html, /<form method="dialog">/)
    assert.match(html, /aria-label="Previous photograph"/)
    assert.match(html, /aria-label="Next photograph"/)
    assert.equal(html.includes('These are labeled placeholders'), entry.sample)
    assert.doesNotMatch(html, /<canvas\b/)
  }
})

test('all generated internal links and assets honor the Pages base and resolve on disk', () => {
  for (const file of htmlFiles(output.pathname)) {
    const html = readFileSync(file, 'utf8')
    const attributes = [...html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)].map((match) => match[1])
    const sourceSets = [...html.matchAll(/\bsrcset="([^"]*)"/g)]
      .flatMap((match) => match[1].split(',').map((item) => item.trim().split(/\s+/)[0]))
    for (const value of [...attributes, ...sourceSets]) {
      assert.ok(value.startsWith('/gallery/'), `${file}: missing base in ${value}`)
      const path = decodeURIComponent(value.split(/[?#]/)[0].slice('/gallery/'.length))
      const resolved = path.endsWith('/') || path === '' ? `${path}index.html` : path
      assert.ok(existsSync(new URL(resolved, output)), `${file}: missing output ${resolved}`)
    }
  }
})

test('homepage does not publish empty personal or contact sections', () => {
  const settings = JSON.parse(readFileSync(new URL('../src/content/settings/site.json', import.meta.url), 'utf8'))
  const home = read('index.html')
  assert.equal(home.includes('id="about-title"'), Boolean(settings.about || settings.email))
  assert.equal(home.includes('mailto:'), Boolean(settings.email))
})
