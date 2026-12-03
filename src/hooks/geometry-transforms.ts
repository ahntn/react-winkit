import {
  clampPosition,
  resizeRect,
  type Position,
  type Rect,
  type ResizeDirection,
} from '../geometry'
import type { GeometryProps } from '../modal-props'
import type { WindowGeometry } from './use-window-geometry'

const DEFAULT_MIN_SIZE = { width: 240, height: 160 }
const DEFAULT_MAX_SIZE = { width: Infinity, height: Infinity }

/** The rules for a user's move or resize, shared by pointer and keyboard input. */
export function createTransforms(geometry: WindowGeometry, props: GeometryProps) {
  const { minSize = DEFAULT_MIN_SIZE, maxSize = DEFAULT_MAX_SIZE } = props
  const getScreen = () => ({
    viewport: geometry.getViewport(),
    headerHeight: geometry.getHeaderHeight(),
  })

  const move = (start: Rect, delta: Position): Rect => {
    const offset = { x: start.x + delta.x, y: start.y + delta.y }
    return { ...start, ...clampPosition(offset, { ...getScreen(), size: start }) }
  }

  const resize = (start: Rect, direction: ResizeDirection, delta: Position): Rect =>
    resizeRect({ ...getScreen(), start, direction, delta, minSize, maxSize })

  return { move, resize }
}
