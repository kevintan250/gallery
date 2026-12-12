import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setupLightbox } from './lightbox'

gsap.registerPlugin(ScrollTrigger)

let disposePage: (() => void) | undefined
let washTween: gsap.core.Tween | undefined
let finishWash: (() => void) | undefined
let washing = false
let revealing = false
let navigation = 0

function moveWash(cover: boolean): Promise<void> {
  if (!cover && (!washing || revealing)) return Promise.resolve()
  revealing = !cover
  washTween?.kill()
  finishWash?.()
  finishWash = undefined
  const layers = document.querySelectorAll<HTMLElement>('.wash-layer')
  // Normalize the CSS percentage transform before GSAP starts tracking it.
  if (!washing) gsap.set(layers, { y: 0, yPercent: 110 })
  washing = true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    washing = false
    revealing = false
    gsap.set(layers, { y: 0, yPercent: 110 })
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    finishWash = resolve
    // Accelerate in and decelerate out so the wash carries through the swap without stalling.
    washTween = gsap.to(layers, {
      yPercent: cover ? 0 : -110,
      duration: .65,
      stagger: cover ? .07 : { each: .07, from: 'end' },
      ease: cover ? 'power2.in' : 'power2.out',
      onComplete: () => {
        if (!cover) {
          gsap.set(layers, { y: 0, yPercent: 110 })
          washing = false
          revealing = false
        }
        finishWash = undefined
        resolve()
      },
    })
  })
}

function setupPage() {
  disposePage?.()
  const controller = new AbortController()
  const cleanupLightbox = setupLightbox(controller.signal)
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('[data-hero]', {
      y: 38,
      opacity: 0,
      duration: 1.1,
      stagger: .12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
      gsap.from(element, {
        y: 32,
        opacity: .15,
        duration: .9,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 94%', once: true },
        clearProps: 'transform,opacity',
      })
    })
    gsap.utils.toArray<HTMLElement>('[data-filmstrip]').forEach((strip) => {
      gsap.from(strip, {
        y: 65,
        scale: .95,
        opacity: .25,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: strip, start: 'top 92%', once: true },
        clearProps: 'transform,opacity',
      })
    })
  })
  media.add('(min-width: 701px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('[data-botanical]').forEach((botanical, index) => {
      gsap.to(botanical, {
        y: (index % 2 === 0 ? -1 : 1) * 70,
        ease: 'none',
        scrollTrigger: {
          trigger: botanical.closest('section'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      })
    })
  })

  disposePage = () => {
    controller.abort()
    cleanupLightbox()
    media.revert()
  }
  void moveWash(false)
}

document.addEventListener('astro:before-preparation', (event) => {
  const currentNavigation = ++navigation
  const load = event.loader
  event.loader = async () => {
    let prepared = false
    try {
      await Promise.all([load(), moveWash(true)])
      prepared = true
    } finally {
      if (currentNavigation === navigation && (!prepared || event.signal.aborted || event.defaultPrevented)) {
        void moveWash(false)
      }
    }
  }
})
document.addEventListener('astro:before-swap', () => {
  disposePage?.()
  disposePage = undefined
})
document.addEventListener('astro:after-swap', () => void moveWash(false))
document.addEventListener('astro:page-load', setupPage)
window.addEventListener('pagehide', () => disposePage?.())
window.addEventListener('pageshow', (event) => {
  if (event.persisted) setupPage()
})
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
  if (event.matches) {
    washTween?.kill()
    finishWash?.()
    finishWash = undefined
    washing = false
    revealing = false
    gsap.set('.wash-layer', { y: 0, yPercent: 110 })
  }
})
