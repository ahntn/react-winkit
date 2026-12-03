import type { PointerEvent } from 'react'

import {
  clampPosition,
  resizeRect,
  type Position,
  type Rect,
  type ResizeDirection,
} from '../geometry'
import type { GeometryProps } from '../modal-props'
import { usePointerGesture, type GestureSession } from './use-pointer-gesture'
import type { WindowGeometry } from './use-window-geometry'

const DEFAULT_MIN_SIZE = { width: 240, height: 160 }
const DEFAULT_MAX_SIZE = { width: Infinity, height: Infinity }
// Pressing these inside the header must act on them, not start a drag.
const INTERACTIVE = 'button, a, input, select, textarea, label'

export function useGeometryGestures(geometry: WindowGeometry, props: GeometryProps) {
  const { minSize = DEFAULT_MIN_SIZE, maxSize = DEFAULT_MAX_SIZE } = props
  const bind = usePointerGesture()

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
        props.onGeometryChange?.(last, phase)
      },
      end: () => {
        if (last) {
          props.onGeometryChange?.(last, 'end')
        }
      },
    }
  }

  const dragHandlers = bind((event: PointerEvent) => {
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) {
      return null
    }
    return createSession('move', (start, delta) => {
      const bounds = {
        size: start,
        viewport: geometry.getViewport(),
        headerHeight: geometry.getHeaderHeight(),
      }
      const offset = { x: start.x + delta.x, y: start.y + delta.y }
      return { ...start, ...clampPosition(offset, bounds) }
    })
  })

  const getResizeHandlers = (direction: ResizeDirection) =>
    bind(() =>
      createSession('resize', (start, delta) =>
        resizeRect({
          start,
          direction,
          delta,
          viewport: geometry.getViewport(),
          headerHeight: geometry.getHeaderHeight(),
          minSize,
          maxSize,
        }),
      ),
    )

  return { dragHandlers, getResizeHandlers }
}
