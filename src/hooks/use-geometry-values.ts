import { animate, useMotionValue } from 'motion/react'

import { rubberBand, type Position, type Rect, type Size } from '../geometry'
import type { GeometryProps } from '../modal-props'
import { SNAP_BACK } from '../motion-presets'

const AUTO = 'auto'
const CENTRED: Position = { x: 0, y: 0 }

/** The four motion values behind a window, and the ways a user's input changes them. */
export function useGeometryValues(props: GeometryProps) {
  const { position, defaultPosition = CENTRED, size, defaultSize } = props
  const initialSize = size === undefined ? defaultSize : size
  const x = useMotionValue((position ?? defaultPosition).x)
  const y = useMotionValue((position ?? defaultPosition).y)
  const width = useMotionValue<number | typeof AUTO>(initialSize?.width ?? AUTO)
  const height = useMotionValue<number | typeof AUTO>(initialSize?.height ?? AUTO)

  /** The explicit size, or null while the window still sizes to its content. */
  const readSize = (): Size | null => {
    const currentWidth = width.get()
    const currentHeight = height.get()
    if (currentWidth === AUTO || currentHeight === AUTO) {
      return null
    }
    return { width: currentWidth, height: currentHeight }
  }

  const write = (offset: Position, explicit: Size | null) => {
    x.set(offset.x)
    y.set(offset.y)
    width.set(explicit?.width ?? AUTO)
    height.set(explicit?.height ?? AUTO)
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

  const getOffset = (): Position => ({ x: x.get(), y: y.get() })
  const style = { x, y, width, height }
  return { style, getOffset, readSize, write, commit, stretch, settle }
}
