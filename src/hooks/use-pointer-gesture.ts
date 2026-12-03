import { useRef, type PointerEvent } from 'react'

import type { Position } from '../geometry'

export type GestureSession = {
  /** `delta` is measured from where the pointer went down, not from the last event. */
  move: (delta: Position) => void
  end: () => void
}

type ActiveGesture = GestureSession & { pointerId: number; origin: Position }

/**
 * Pointer capture keeps events coming to the handle even when the pointer leaves it or
 * the window, so no document-level listeners are needed.
 */
export const usePointerGesture = () => {
  const activeRef = useRef<ActiveGesture | null>(null)

  const finish = (event: PointerEvent) => {
    const active = activeRef.current
    if (active?.pointerId !== event.pointerId) {
      return
    }
    activeRef.current = null
    active.end()
  }

  return (begin: (event: PointerEvent) => GestureSession | null) => ({
    onPointerDown: (event: PointerEvent) => {
      // Primary button of the primary pointer only; ignore a second finger.
      if (event.button !== 0 || !event.isPrimary) {
        return
      }
      const session = begin(event)
      if (!session) {
        return
      }
      event.preventDefault() // no text selection while dragging
      event.currentTarget.setPointerCapture(event.pointerId)
      const origin = { x: event.clientX, y: event.clientY }
      activeRef.current = { ...session, pointerId: event.pointerId, origin }
    },
    onPointerMove: (event: PointerEvent) => {
      const active = activeRef.current
      if (active?.pointerId !== event.pointerId) {
        return
      }
      const { origin } = active
      active.move({ x: event.clientX - origin.x, y: event.clientY - origin.y })
    },
    onPointerUp: finish,
    onPointerCancel: finish,
  })
}
