'use client'

import { useRef, useEffect, useCallback, useState } from 'react'
import gsap from 'gsap'
import styles from './CollectionCanvas.module.css'

export default function CollectionCanvas({ collection, onImageClick }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const appRef = useRef(null)
  const worldRef = useRef(null)
  const dragState = useRef({ dragging: false, startX: 0, startY: 0, worldStartX: 0, worldStartY: 0, moved: false })
  const [loaded, setLoaded] = useState(false)

  const cleanupRef = useRef(null)

  const initPixi = useCallback(async () => {
    const PIXI = await import('pixi.js')

    const app = new PIXI.Application()
    await app.init({
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: 0xf5f0eb,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    })

    containerRef.current.appendChild(app.canvas)
    canvasRef.current = app.canvas
    app.canvas.style.touchAction = 'none'

    const world = new PIXI.Container()
    app.stage.addChild(world)
    worldRef.current = world
    appRef.current = app

    const { width: canvasWidth, height: canvasHeight, images } = collection.canvas

    // Load and create sprites
    const sprites = []
    for (let i = 0; i < images.length; i++) {
      const imgData = images[i]
      try {
        const texture = await PIXI.Assets.load(imgData.src)
        const sprite = new PIXI.Sprite(texture)
        const aspect = texture.height / texture.width
        sprite.width = imgData.width
        sprite.height = imgData.width * aspect
        sprite.x = imgData.x
        sprite.y = imgData.y
        sprite.anchor.set(0)
        sprite.rotation = (imgData.rotation || 0) * (Math.PI / 180)
        sprite.alpha = 0
        sprite.eventMode = 'static'
        sprite.cursor = 'pointer'
        sprite.userData = imgData

        sprite.on('pointerup', () => {
          if (!dragState.current.moved) {
            onImageClick?.(imgData)
          }
        })

        world.addChild(sprite)
        sprites.push(sprite)
      } catch (err) {
        console.warn(`Failed to load image: ${imgData.src}`, err)
      }
    }

    // Develop animation — staggered alpha fade-in
    sprites.forEach((sprite, i) => {
      gsap.to(sprite, {
        alpha: 1,
        duration: 1.2,
        delay: 0.3 + i * 0.18,
        ease: 'power2.out',
      })
    })

    setLoaded(true)

    // Panning
    const clampWorld = () => {
      const scale = world.scale.x
      const minX = -(canvasWidth * scale - app.screen.width)
      const minY = -(canvasHeight * scale - app.screen.height)
      world.x = Math.max(minX, Math.min(0, world.x))
      world.y = Math.max(minY, Math.min(0, world.y))
    }

    app.stage.eventMode = 'static'
    app.stage.hitArea = app.screen

    app.stage.on('pointerdown', (e) => {
      dragState.current = {
        dragging: true,
        startX: e.global.x,
        startY: e.global.y,
        worldStartX: world.x,
        worldStartY: world.y,
        moved: false,
      }
    })

    app.stage.on('pointermove', (e) => {
      if (!dragState.current.dragging) return
      const dx = e.global.x - dragState.current.startX
      const dy = e.global.y - dragState.current.startY

      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        dragState.current.moved = true
      }

      world.x = dragState.current.worldStartX + dx
      world.y = dragState.current.worldStartY + dy
      clampWorld()
    })

    app.stage.on('pointerup', () => {
      dragState.current.dragging = false
    })
    app.stage.on('pointerupoutside', () => {
      dragState.current.dragging = false
    })

    // Wheel: use deltaX/deltaY to pan, only zoom on pinch (ctrlKey)
    const handleWheel = (e) => {
      e.preventDefault()

      if (e.ctrlKey) {
        // Trackpad pinch-to-zoom (browsers fire wheel with ctrlKey)
        const scaleFactor = e.deltaY > 0 ? 0.97 : 1.03
        const newScale = Math.max(0.4, Math.min(2.5, world.scale.x * scaleFactor))

        const rect = app.canvas.getBoundingClientRect()
        const mouseX = (e.clientX - rect.left) * (app.screen.width / rect.width)
        const mouseY = (e.clientY - rect.top) * (app.screen.height / rect.height)

        const worldMouseX = (mouseX - world.x) / world.scale.x
        const worldMouseY = (mouseY - world.y) / world.scale.y

        world.scale.set(newScale)
        world.x = mouseX - worldMouseX * newScale
        world.y = mouseY - worldMouseY * newScale
      } else {
        // Two-finger scroll → pan
        world.x -= e.deltaX
        world.y -= e.deltaY
      }
      clampWorld()
    }

    app.canvas.addEventListener('wheel', handleWheel, { passive: false })

    // Pinch to zoom (mobile)
    let lastPinchDist = 0
    const handleTouchMove = (e) => {
      if (e.touches.length === 2) {
        e.preventDefault()
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (lastPinchDist > 0) {
          const scaleFactor = dist / lastPinchDist
          const newScale = Math.max(0.4, Math.min(2.5, world.scale.x * scaleFactor))

          const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2
          const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2
          const rect = app.canvas.getBoundingClientRect()
          const mouseX = (midX - rect.left) * (app.screen.width / rect.width)
          const mouseY = (midY - rect.top) * (app.screen.height / rect.height)

          const worldMouseX = (mouseX - world.x) / world.scale.x
          const worldMouseY = (mouseY - world.y) / world.scale.y

          world.scale.set(newScale)
          world.x = mouseX - worldMouseX * newScale
          world.y = mouseY - worldMouseY * newScale
          clampWorld()
        }
        lastPinchDist = dist
      }
    }

    const handleTouchEnd = () => { lastPinchDist = 0 }

    app.canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
    app.canvas.addEventListener('touchend', handleTouchEnd)

    // Resize
    const handleResize = () => {
      app.renderer.resize(window.innerWidth, window.innerHeight)
      app.stage.hitArea = app.screen
      clampWorld()
    }
    window.addEventListener('resize', handleResize)

    // Store cleanup refs
    const canvasEl = app.canvas
    cleanupRef.current = () => {
      window.removeEventListener('resize', handleResize)
      canvasEl.removeEventListener('wheel', handleWheel)
      canvasEl.removeEventListener('touchmove', handleTouchMove)
      canvasEl.removeEventListener('touchend', handleTouchEnd)
      if (canvasEl.parentNode) {
        canvasEl.parentNode.removeChild(canvasEl)
      }
      app.destroy(true, { children: true })
    }
  }, [collection, onImageClick])

  useEffect(() => {
    initPixi()
    return () => {
      cleanupRef.current?.()
    }
  }, [initPixi])

  return (
    <div ref={containerRef} className={styles.container} />
  )
}
