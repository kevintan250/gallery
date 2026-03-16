import { useRef, useEffect, useCallback } from 'react'

export function usePixiApp() {
  const appRef = useRef(null)
  const containerRef = useRef(null)

  const destroy = useCallback(() => {
    if (appRef.current) {
      appRef.current.destroy(true, { children: true })
      appRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => destroy()
  }, [destroy])

  return { appRef, containerRef, destroy }
}
