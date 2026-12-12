import gsap from 'gsap'

export function setupLightbox(signal: AbortSignal) {
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]')
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-photo]')]
  if (!dialog || !links.length) return () => {}

  const image = dialog.querySelector<HTMLImageElement>('[data-lightbox-image]')!
  const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]')!
  const status = dialog.querySelector<HTMLElement>('[data-lightbox-status]')!
  const previous = dialog.querySelector<HTMLButtonElement>('[data-previous]')!
  const next = dialog.querySelector<HTMLButtonElement>('[data-next]')!
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let activeIndex = 0
  let returnFocus: HTMLAnchorElement | undefined
  // Programmatic focus only shows a ring when the visitor is navigating by keyboard.
  let usingKeyboard = false
  const closeButton = dialog.querySelector<HTMLButtonElement>('.lightbox-close')!
  document.addEventListener('keydown', (event) => {
    if (!event.metaKey && !event.ctrlKey && !event.altKey) usingKeyboard = true
  }, { capture: true, signal })
  document.addEventListener('pointerdown', () => { usingKeyboard = false }, { capture: true, signal })
  let tween: gsap.core.Tween | undefined

  const ready = () => {
    image.hidden = false
    status.textContent = `${activeIndex + 1} / ${links.length}`
  }
  image.addEventListener('load', ready, { signal })
  image.addEventListener('error', () => {
    status.textContent = 'Unable to load this photograph.'
  }, { signal })

  const show = (index: number) => {
    const link = links[index]
    if (!link) return
    activeIndex = index
    image.hidden = true
    status.textContent = `Loading impression ${index + 1} of ${links.length}`
    caption.textContent = link.dataset.caption!
    image.alt = link.dataset.alt!
    image.width = Number(link.dataset.width)
    image.height = Number(link.dataset.height)
    image.src = link.href
    previous.disabled = index === 0
    next.disabled = index === links.length - 1
    if (image.complete && image.naturalWidth > 0) ready()
    tween?.kill()
    gsap.set(image, { clearProps: 'transform,opacity' })
    if (!reduceMotion.matches) {
      tween = gsap.fromTo(image, { opacity: .35, scale: .98 }, { opacity: 1, scale: 1, duration: .4, ease: 'power2.out' })
    }
  }

  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      returnFocus = link
      show(index)
      dialog.showModal()
      closeButton.blur()
      closeButton.focus({ focusVisible: usingKeyboard })
    }, { signal })
  })
  previous.addEventListener('click', () => show(activeIndex - 1), { signal })
  next.addEventListener('click', () => show(activeIndex + 1), { signal })
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      show(activeIndex + (event.key === 'ArrowRight' ? 1 : -1))
    }
  }, { signal })
  const restoreFocus = () => {
    tween?.kill()
    if (!returnFocus || document.activeElement === returnFocus && returnFocus.matches(':focus-visible') === usingKeyboard) return
    returnFocus.blur()
    returnFocus.focus({ preventScroll: true, focusVisible: usingKeyboard })
  }
  // Close synchronously so the browser's own focus restoration can't paint a ring first.
  closeButton.addEventListener('click', (event) => {
    event.preventDefault()
    dialog.close()
    restoreFocus()
  }, { signal })
  dialog.addEventListener('close', restoreFocus, { signal })
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) tween?.progress(1)
  }, { signal })

  return () => {
    tween?.kill()
    if (dialog.open) dialog.close()
  }
}
