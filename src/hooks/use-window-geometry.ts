import { useMotionValue } from 'motion/react'
import { useEffect, useLayoutEffect, useRef } from 'react'

import { clampPosition, fitSize, type Position, type Rect, type Size } from '../geometry'
import type { GeometryProps } from '../modal-props'

const AUTO = 'auto'
const CENTRED: Position = { x: 0, y: 0 }

const getViewport = (): Size => ({
  width: document.documentElement.clientWidth,
  height: document.documentElement.clientHeight,
})

/**
 * Geometry lives in motion values, which write to the DOM without re-rendering React.
 * A controlled prop is simply copied into them whenever it changes.
 */
export function useWindowGeometry(props: GeometryProps) {
  const { position, defaultPosition = CENTRED, size, defaultSize } = props
  const initialSize = size === undefined ? defaultSize : size
  const x = useMotionValue((position ?? defaultPosition).x)
  const y = useMotionValue((position ?? defaultPosition).y)
  const width = useMotionValue<number | typeof AUTO>(initialSize?.width ?? AUTO)
  const height = useMotionValue<number | typeof AUTO>(initialSize?.height ?? AUTO)
  const windowRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)

  /** The explicit size, or null while the window still sizes to its content. */
  const readSize = (): Size | null => {
    const currentWidth = width.get()
    const currentHeight = height.get()
    if (currentWidth === AUTO || currentHeight === AUTO) {
      return null
    }
    return { width: currentWidth, height: currentHeight }
  }

  const getHeaderHeight = () => headerRef.current?.getBoundingClientRect().height ?? 0

  const measure = (): Rect => {
    const box = windowRef.current?.getBoundingClientRect()
    // Only width and height are read: placement follows from the offset and viewport.
    return { x: x.get(), y: y.get(), width: box?.width ?? 0, height: box?.height ?? 0 }
  }

  /** Clamps to the viewport, writes the values and returns what is now shown. */
  const show = (offset: Position, explicit: Size | null): Rect => {
    const viewport = getViewport()
    const fitted = explicit && fitSize(explicit, viewport)
    const shownSize = fitted ?? measure()
    const bounds = { size: shownSize, viewport, headerHeight: getHeaderHeight() }
    const shown = clampPosition(offset, bounds)
    x.set(shown.x)
    y.set(shown.y)
    width.set(fitted?.width ?? AUTO)
    height.set(fitted?.height ?? AUTO)
    return { ...shown, width: shownSize.width, height: shownSize.height }
  }

  /** A change made by the user. Controlled values wait for the parent to send them. */
  const commit = (rect: Rect, hasNewSize: boolean) => {
    if (position === undefined) {
      x.set(rect.x)
      y.set(rect.y)
    }
    if (size === undefined && hasNewSize) {
      width.set(rect.width)
      height.set(rect.height)
    }
  }

  // Runs on mount too, which rescues a stored position that is now off screen.
  useLayoutEffect(() => {
    show(position ?? { x: x.get(), y: y.get() }, size === undefined ? readSize() : size)
    // Depend on the numbers, so an inline `position={{ x, y }}` does not re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position?.x, position?.y, size?.width, size?.height, size === null])

  const reclampRef = useRef(() => {})
  useLayoutEffect(() => {
    reclampRef.current = () => {
      const before = measure()
      const after = show(before, readSize())
      if (after.x !== before.x || after.y !== before.y) {
        props.onGeometryChange?.(after, 'end')
      }
    }
  })

  useEffect(() => {
    const onResize = () => reclampRef.current()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const style = { x, y, width, height }
  return { style, windowRef, headerRef, measure, commit, getViewport, getHeaderHeight }
}

export type WindowGeometry = ReturnType<typeof useWindowGeometry>
