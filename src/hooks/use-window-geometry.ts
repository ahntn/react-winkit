import { animate, useMotionValue } from 'motion/react'
import { useEffect, useLayoutEffect, useRef } from 'react'

import {
  clampPosition,
  fitSize,
  rubberBand,
  type Position,
  type Rect,
  type Size,
} from '../geometry'
import type { GeometryProps } from '../modal-props'
import { SNAP_BACK } from '../motion-presets'

const AUTO = 'auto'
const CENTRED: Position = { x: 0, y: 0 }

/**
 * Layout size, unaffected by the enter animation's scale. offsetWidth alone is rounded to
 * an integer, which can fix a window a fraction too narrow and wrap its text.
 */
const getLayoutSize = (element: HTMLElement | null): Size => {
  if (!element) {
    return { width: 0, height: 0 }
  }
  const computed = getComputedStyle(element)
  return {
    // jsdom computes no layout, hence the fallback.
    width: parseFloat(computed.width) || element.offsetWidth,
    height: parseFloat(computed.height) || element.offsetHeight,
  }
}

const getViewport = (): Size => ({
  width: document.documentElement.clientWidth,
  height: document.documentElement.clientHeight,
})

/**
 * Geometry lives in motion values, which write to the DOM without re-rendering React.
 * A controlled prop is simply copied into them whenever it changes.
 */
export function useWindowGeometry(props: GeometryProps, isSheet: boolean) {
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

  const getHeaderHeight = () => headerRef.current?.offsetHeight ?? 0

  const measure = (): Rect => {
    // An explicit size is read from the values, which are ahead of the DOM by a frame.
    const { width: shownWidth, height: shownHeight } =
      readSize() ?? getLayoutSize(windowRef.current)
    return { x: x.get(), y: y.get(), width: shownWidth, height: shownHeight }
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

  /** While dragging past an edge, follow the pointer a little. Uncontrolled only. */
  const stretch = (raw: Position, clamped: Position) => {
    if (position === undefined) {
      x.set(rubberBand(raw.x, clamped.x))
      y.set(rubberBand(raw.y, clamped.y))
    }
  }

  /** Springs back from a stretch to the reported position. */
  const settle = (target: Position) => {
    if (position !== undefined) {
      return
    }
    if (x.get() !== target.x) {
      animate(x, target.x, SNAP_BACK)
    }
    if (y.get() !== target.y) {
      animate(y, target.y, SNAP_BACK)
    }
  }

  // Runs on mount too, which rescues a stored position that is now off screen.
  useLayoutEffect(() => {
    // A sheet fills the screen; measuring it would corrupt the stored window geometry.
    if (isSheet) {
      return
    }
    show(position ?? { x: x.get(), y: y.get() }, size === undefined ? readSize() : size)
    // Depend on the numbers, so an inline `position={{ x, y }}` does not re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position?.x, position?.y, size?.width, size?.height, size === null, isSheet])

  const reclampRef = useRef(() => {})
  useLayoutEffect(() => {
    reclampRef.current = () => {
      if (isSheet) {
        return
      }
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
  return {
    style,
    windowRef,
    headerRef,
    measure,
    commit,
    stretch,
    settle,
    getViewport,
    getHeaderHeight,
  }
}

export type WindowGeometry = ReturnType<typeof useWindowGeometry>
