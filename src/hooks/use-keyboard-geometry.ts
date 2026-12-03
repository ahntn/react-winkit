import { useRef, type KeyboardEvent } from 'react'

import type { Position, Rect } from '../geometry'
import type { GeometryProps } from '../modal-props'
import { createTransforms } from './geometry-transforms'
import type { WindowGeometry } from './use-window-geometry'

export const KEY_STEP = 10

const ARROWS: Record<string, Position> = {
  ArrowLeft: { x: -KEY_STEP, y: 0 },
  ArrowRight: { x: KEY_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEY_STEP },
  ArrowDown: { x: 0, y: KEY_STEP },
}

/**
 * Arrows move; Shift+arrows move the right or bottom edge. Each key repeat reports
 * `move` or `resize`, and releasing the key (or leaving the button) reports `end`.
 */
export const useKeyboardGeometry = (geometry: WindowGeometry, props: GeometryProps) => {
  const lastRef = useRef<Rect | null>(null)
  const transforms = createTransforms(geometry, props)

  const finish = () => {
    const last = lastRef.current
    if (last) {
      lastRef.current = null
      props.onGeometryChange?.(last, 'end')
    }
  }

  return {
    onKeyDown: (event: KeyboardEvent) => {
      const delta = ARROWS[event.key]
      // Leave browser and screen reader shortcuts alone.
      if (!delta || event.altKey || event.ctrlKey || event.metaKey) {
        return
      }
      event.preventDefault()
      const start = geometry.measure()
      const isResize = event.shiftKey
      const rect = isResize
        ? transforms.resize(start, delta.x ? 'e' : 's', delta)
        : transforms.move(start, delta)
      lastRef.current = rect
      geometry.commit(rect, isResize)
      props.onGeometryChange?.(rect, isResize ? 'resize' : 'move')
    },
    onKeyUp: (event: KeyboardEvent) => {
      if (ARROWS[event.key]) {
        finish()
      }
    },
    onBlur: finish,
  }
}
