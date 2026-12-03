// Pure window maths: no DOM, no React.
// A position is an offset from the centred placement, so it survives viewport changes.

export type Position = { x: number; y: number }
export type Size = { width: number; height: number }
export type Rect = Position & Size

export type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

/** Matches the `calc(100vw - 2rem)` cap in styles.css, at a 16px root font size. */
export const VIEWPORT_MARGIN = 16

// min is applied last-but-one so that max wins when the two conflict (tiny viewports).
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

const largestSide = (viewportSide: number) => viewportSide - 2 * VIEWPORT_MARGIN

export function fitSize(size: Size, viewport: Size): Size {
  return {
    width: Math.min(size.width, largestSide(viewport.width)),
    height: Math.min(size.height, largestSide(viewport.height)),
  }
}

export function toTopLeft(offset: Position, size: Size, viewport: Size): Position {
  return {
    x: (viewport.width - size.width) / 2 + offset.x,
    y: (viewport.height - size.height) / 2 + offset.y,
  }
}

export function toOffset(topLeft: Position, size: Size, viewport: Size): Position {
  return {
    x: topLeft.x - (viewport.width - size.width) / 2,
    y: topLeft.y - (viewport.height - size.height) / 2,
  }
}

const RUBBER_BAND = 0.3

/** Where to draw a drag that has gone past its limit: a fraction of the way beyond. */
export const rubberBand = (raw: number, limit: number) =>
  limit + (raw - limit) * RUBBER_BAND

type Bounds = { size: Size; viewport: Size; headerHeight: number }

/** Keeps the whole header on screen. The body may hang off the bottom. */
export function clampPosition(offset: Position, bounds: Bounds): Position {
  const { size, viewport, headerHeight } = bounds
  const topLeft = toTopLeft(offset, size, viewport)
  const clamped = {
    x: clamp(topLeft.x, 0, Math.max(0, viewport.width - size.width)),
    y: clamp(topLeft.y, 0, Math.max(0, viewport.height - headerHeight)),
  }
  return toOffset(clamped, size, viewport)
}

type Axis = {
  start: number
  length: number
  delta: number
  /** -1 drags the near edge (left/top), 1 the far edge, 0 leaves the axis alone. */
  edge: -1 | 0 | 1
  min: number
  max: number
  viewportLength: number
}

function resizeAxis(axis: Axis) {
  const { start, length, delta, edge, min, max, viewportLength } = axis
  if (edge === 0) {
    return { start, length }
  }
  const end = start + length
  // Room up to the screen edge. Never less than today, so an overhang does not snap.
  const room = Math.max(edge === 1 ? viewportLength - start : end, length)
  const cap = Math.min(max, largestSide(viewportLength), room)
  const next = clamp(length + edge * delta, min, cap)
  return { start: edge === 1 ? start : end - next, length: next }
}

const edgeOf = (direction: ResizeDirection, near: string, far: string) => {
  if (direction.includes(near)) {
    return -1
  }
  return direction.includes(far) ? 1 : 0
}

export type Resize = {
  start: Rect
  direction: ResizeDirection
  delta: Position
  viewport: Size
  headerHeight: number
  minSize: Size
  maxSize: Size
}

/**
 * The box is centred, so growing it by d moves both edges out by d / 2. Working in
 * top-left coordinates and converting back yields the translate that pins the far edge.
 */
export function resizeRect(resize: Resize): Rect {
  const { start, direction, delta, viewport, headerHeight, minSize, maxSize } = resize
  const topLeft = toTopLeft(start, start, viewport)
  const horizontal = resizeAxis({
    start: topLeft.x,
    length: start.width,
    delta: delta.x,
    edge: edgeOf(direction, 'w', 'e'),
    min: minSize.width,
    max: maxSize.width,
    viewportLength: viewport.width,
  })
  const vertical = resizeAxis({
    start: topLeft.y,
    length: start.height,
    delta: delta.y,
    edge: edgeOf(direction, 'n', 's'),
    min: minSize.height,
    max: maxSize.height,
    viewportLength: viewport.height,
  })
  const size = { width: horizontal.length, height: vertical.length }
  const offset = toOffset({ x: horizontal.start, y: vertical.start }, size, viewport)
  return { ...clampPosition(offset, { size, viewport, headerHeight }), ...size }
}
