'use client'

import { createContext, useContext, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const TransitionContext = createContext(null)

export function TransitionProvider({ children }) {
  const router = useRouter()
  const [transitioning, setTransitioning] = useState(false)
  const [targetCollection, setTargetCollection] = useState(null)
  const [direction, setDirection] = useState(null) // 'in' or 'out'
  const scrollPositionRef = useRef(0)
  const onMidpointRef = useRef(null)
  const onCompleteRef = useRef(null)

  const transitionTo = useCallback((collectionId) => {
    if (transitioning) return
    setTransitioning(true)
    setTargetCollection(collectionId)
    setDirection('in')

    onMidpointRef.current = () => {
      router.push(`/collection/${collectionId}`)
    }
    onCompleteRef.current = () => {
      setTransitioning(false)
      setDirection(null)
    }
  }, [transitioning, router])

  const transitionBack = useCallback(() => {
    if (transitioning) return
    setTransitioning(true)
    setDirection('out')

    onMidpointRef.current = () => {
      router.push('/')
    }
    onCompleteRef.current = () => {
      setTransitioning(false)
      setDirection(null)
      setTargetCollection(null)
    }
  }, [transitioning, router])

  const fireMidpoint = useCallback(() => {
    onMidpointRef.current?.()
  }, [])

  const fireComplete = useCallback(() => {
    onCompleteRef.current?.()
  }, [])

  return (
    <TransitionContext.Provider value={{
      transitioning,
      targetCollection,
      direction,
      transitionTo,
      transitionBack,
      fireMidpoint,
      fireComplete,
      scrollPositionRef,
    }}>
      {children}
    </TransitionContext.Provider>
  )
}

export function useTransition() {
  const ctx = useContext(TransitionContext)
  if (!ctx) throw new Error('useTransition must be used within TransitionProvider')
  return ctx
}
