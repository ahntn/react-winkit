import { useReducedMotion } from 'motion/react'
import type { PointerEvent } from 'react'

import type { Position, Rect, ResizeDirection } from '../geometry'
import type { GeometryProps } from '../modal-props'
import { createTransforms } from './geometry-transforms'
import { usePointerGesture, type GestureSession } from './use-pointer-gesture'
import type { WindowGeometry } from './use-window-geometry'

// Pressing these inside the header must act on them, not start a drag.
const INTERACTIVE = 'button, a, input, select, textarea, label'

export function useGeometryGestures(geometry: WindowGeometry, props: GeometryProps) {
  const bind = usePointerGesture()
  const isReducedMotion = useReducedMotion()
  const transforms = createTransforms(geometry, props)

  const createSession = (
    phase: 'move' | 'resize',
    toRect: (start: Rect, delta: Position) => Rect,
  ): GestureSession => {
    const start = geometry.measure()
    let last: Rect | null = null
    return {
      move: (delta) => {
        // A press that never moves must not fire callbacks or fix the size.
        if (!last && delta.x === 0 && delta.y === 0) {
          return
        }
        last = toRect(start, delta)
        geometry.commit(last, phase === 'resize')
        if (phase === 'move' && !isReducedMotion) {
          geometry.stretch({ x: start.x + delta.x, y: start.y + delta.y }, last)
        }
        props.onGeometryChange?.(last, phase)
      },
      end: () => {
        if (!last) {
          return
        }
        if (phase === 'move') {
          geometry.settle(last)
        }
        props.onGeometryChange?.(last, 'end')
      },
    }
  }

  const dragHandlers = bind((event: PointerEvent) => {
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) {
      return null
    }
    return createSession('move', transforms.move)
  })

  const getResizeHandlers = (direction: ResizeDirection) =>
    bind(() =>
      createSession('resize', (start, delta) =>
        transforms.resize(start, direction, delta),
      ),
    )

  return { dragHandlers, getResizeHandlers }
}
