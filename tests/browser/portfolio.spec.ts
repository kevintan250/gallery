import { expect, test } from '@playwright/test'

test('lightbox supports keyboard browsing, native Escape, and focus restoration', async ({ page }) => {
  await page.goto('/gallery/collection/coastal/')
  const first = page.getByRole('link', { name: 'Enlarge Low tide, March' })
  await first.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const close = page.getByRole('button', { name: 'Close photograph' })
  await expect(close).toBeFocused()
  expect(await close.evaluate((element) => element.matches(':focus-visible'))).toBe(false)
  await expect(dialog.getByRole('status')).toHaveText('1 / 6')
  await expect(page.getByRole('button', { name: 'Previous photograph' })).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('heading')).toHaveText('Coastal / Sea spray at dawn')
  await expect(dialog.getByRole('status')).toHaveText('2 / 6')
  await page.keyboard.press('ArrowLeft')
  await expect(dialog.getByRole('heading')).toHaveText('Coastal / Low tide, March')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Next photograph' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(first).toBeFocused()
  expect(await first.evaluate((element) => element.matches(':focus-visible'))).toBe(true)

  await page.keyboard.press('Enter')
  await expect(close).toBeFocused()
  expect(await close.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await close.click()
  await expect(dialog).not.toBeVisible()
  await expect(first).toBeFocused()
  expect(await first.evaluate((element) => element.matches(':focus-visible'))).toBe(false)
})

test('failed lightbox images report an error', async ({ page }) => {
  await page.goto('/gallery/collection/coastal/')
  const second = page.getByRole('link', { name: 'Enlarge Sea spray at dawn' })
  const imageURL = await second.getAttribute('href')
  await page.route(`**${imageURL}`, (route) => route.abort())
  await second.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('status')).toContainText('Unable to load')
  await page.keyboard.press('Escape')
  await expect(second).toBeFocused()
})

test('mobile reduced motion leaves content visible and supports live preference changes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/gallery/')
  await expect(page.locator('.wash')).toBeHidden()
  await expect(page.locator('h1')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  expect(await page.locator('[data-hero]').evaluateAll((elements) =>
    elements.every((element) => getComputedStyle(element).opacity === '1'),
  )).toBe(true)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(() => page.locator('[data-hero]').evaluateAll((elements) =>
    elements.every((element) => getComputedStyle(element).opacity === '1'),
  )).toBe(true)
  await page.getByRole('link', { name: 'Coastal', exact: true }).click()
  await expect(page).toHaveURL(/\/gallery\/collection\/coastal\/$/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('client navigation, deep links, and browser back preserve a usable archive', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/gallery/')
  await page.evaluate(() => Reflect.set(window, '__portfolioNavigationProbe', true))
  const coastal = page.getByRole('link', { name: 'Coastal', exact: true })
  await coastal.scrollIntoViewIfNeeded()
  let releaseLoad!: () => void
  const pausedLoad = new Promise<void>((resolve) => { releaseLoad = resolve })
  await page.route('**/gallery/collection/coastal/', async (route) => {
    await pausedLoad
    await route.continue()
  }, { times: 1 })
  const click = coastal.click()
  try {
    await expect.poll(async () => {
      const bounds = await page.locator('.wash-layer-deep').boundingBox()
      return bounds !== null && bounds.y <= 0 && bounds.y + bounds.height >= page.viewportSize()!.height
    }).toBe(true)
  } finally {
    releaseLoad()
    await click
  }
  await expect(page).toHaveURL(/\/gallery\/collection\/coastal\/$/)
  await expect.poll(async () => {
    const bounds = await page.locator('.wash-layer-deep').boundingBox()
    return bounds !== null && bounds.y >= page.viewportSize()!.height
  }).toBe(true)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Coastal.')
  expect(await page.evaluate(() => Reflect.get(window, '__portfolioNavigationProbe'))).toBe(true)
  await page.getByRole('link', { name: 'Next study Forest' }).click()
  await expect(page).toHaveURL(/\/gallery\/collection\/forest\/$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/gallery\/collection\/coastal\/$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/gallery\/$/)
  await expect(coastal).toBeInViewport()
  await coastal.click()
  await page.getByRole('link', { name: 'Enlarge Low tide, March' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(errors).toEqual([])
})

test('prefetched navigation reveals immediately after the wash covers the page', async ({ page }) => {
  await page.goto('/gallery/')
  const coastal = page.getByRole('link', { name: 'Coastal', exact: true })
  const prefetched = page.waitForRequest((request) => request.url().endsWith('/gallery/collection/coastal/'))
  await coastal.scrollIntoViewIfNeeded()
  await prefetched
  await page.evaluate(() => {
    const samples: Array<[number, boolean]> = []
    Reflect.set(window, '__washSamples', samples)
    const sample = (time: number) => {
      const bounds = document.querySelector('.wash-layer-deep')?.getBoundingClientRect()
      if (bounds) samples.push([time, bounds.top <= 0 && bounds.bottom >= window.innerHeight])
      if (time < 4000 + samples[0]![0]) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await coastal.click()
  await expect(page).toHaveURL(/\/gallery\/collection\/coastal\/$/)
  await expect.poll(async () => (await page.locator('.wash-layer-deep').boundingBox())!.y >= page.viewportSize()!.height).toBe(true)
  const samples = await page.evaluate(() => Reflect.get(window, '__washSamples') as Array<[number, boolean]>)
  const covered = samples.filter(([, full]) => full)
  expect(covered.length).toBeGreaterThan(0)
  // Time spent fully covering the viewport, including the DOM swap; a stall would show as a long plateau.
  expect(covered.at(-1)![0] - covered[0]![0]).toBeLessThan(150)
})

test('collections and full-sized photographs remain accessible without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('http://127.0.0.1:4327/gallery/')
  await page.getByRole('link', { name: 'Coastal', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Coastal.')
  await page.getByRole('link', { name: 'Enlarge Low tide, March' }).click()
  await expect(page).toHaveURL(/\/gallery\/_astro\/.*\.webp$/)
  await context.close()
})
