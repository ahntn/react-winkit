import { useLayoutEffect, useRef } from 'react'

import { clampPosition, fitSize, type Position, type Rect, type Size } from '../geometry'
import type { GeometryProps } from '../modal-props'
import { getLayoutSize, getViewport } from '../window-size'
import { useGeometryValues } from './use-geometry-values'
import { useViewportResize } from './use-viewport-resize'

/**
 * Geometry lives in motion values, which write to the DOM without re-rendering React.
 * A controlled prop is simply copied into them whenever it changes.
 */
export const useWindowGeometry = (props: GeometryProps, isFixed: boolean) => {
  const { position, size } = props
  const values = useGeometryValues(props)
  const windowRef = useRef<HTMLDivElement>(null)

  const measure = (): Rect => {
    // An explicit size is read from the values, which are ahead of the DOM by a frame.
    const shownSize = values.readSize() ?? getLayoutSize(windowRef.current)
    return { ...values.getOffset(), ...shownSize }
  }

  /** Clamps to the viewport, writes the values and returns what is now shown. */
  const show = (offset: Position, explicit: Size | null): Rect => {
    const viewport = getViewport()
    const fitted = explicit && fitSize(explicit, viewport)
    const { width, height } = fitted ?? measure()
    const shownSize = { width, height }
    const bounds = { size: shownSize, viewport }
    const shown = clampPosition(offset, bounds)
    values.write(shown, fitted)
    return { ...shown, ...shownSize }
  }

  // Runs on mount too, which rescues a stored position that is now off screen.
  useLayoutEffect(() => {
    // A sheet or maximized window fills the screen; measuring it would corrupt the stored window geometry.
    if (isFixed) {
      return
    }
    show(position ?? values.getOffset(), size === undefined ? values.readSize() : size)
    // Depend on the numbers, so an inline `position={{ x, y }}` does not re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position?.x, position?.y, size?.width, size?.height, size === null, isFixed])

  useViewportResize(() => {
    if (isFixed) {
      return
    }
    const before = measure()
    const after = show(before, values.readSize())
    if (after.x !== before.x || after.y !== before.y) {
      props.onGeometryChange?.(after, 'end')
    }
  })

  const { style, commit } = values
  return { style, windowRef, measure, commit, getViewport }
}

export type WindowGeometry = ReturnType<typeof useWindowGeometry>
