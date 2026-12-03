import { useSyncExternalStore } from 'react'

// jsdom and server rendering have no matchMedia; treat the query as not matching.
const canMatch = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'

export const useMediaQuery = (query: string) => {
  const subscribe = (onChange: () => void) => {
    if (!canMatch()) {
      return () => {}
    }
    const list = window.matchMedia(query)
    list.addEventListener('change', onChange)
    return () => list.removeEventListener('change', onChange)
  }
  const getSnapshot = () => canMatch() && window.matchMedia(query).matches

  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
