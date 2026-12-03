import { useEffect, useLayoutEffect, useRef } from 'react'

/** Calls the latest `onResize` without re-subscribing on every render. */
export const useViewportResize = (onResize: () => void) => {
  const handlerRef = useRef(onResize)
  useLayoutEffect(() => {
    handlerRef.current = onResize
  })

  useEffect(() => {
    const listener = () => handlerRef.current()
    window.addEventListener('resize', listener)
    return () => window.removeEventListener('resize', listener)
  }, [])
}
