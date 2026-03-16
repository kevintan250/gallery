import { useRef, useCallback } from 'react'

export function useScrollPosition() {
  const positionRef = useRef(0)

  const save = useCallback((position) => {
    positionRef.current = position
  }, [])

  const restore = useCallback(() => {
    return positionRef.current
  }, [])

  const reset = useCallback(() => {
    positionRef.current = 0
  }, [])

  return { save, restore, reset, positionRef }
}
