import {
  clampPosition,
  fitSize,
  resizeRect,
  rubberBand,
  toOffset,
  toTopLeft,
  type Rect,
  type Resize,
} from './geometry'

const viewport = { width: 1000, height: 800 }
// Centred: top-left is (300, 250), bottom-right is (700, 550).
const start: Rect = { x: 0, y: 0, width: 400, height: 300 }

const resize = (overrides: Partial<Resize>) =>
  resizeRect({
    start,
    direction: 'se',
    delta: { x: 0, y: 0 },
    viewport,
    headerHeight: 40,
    minSize: { width: 200, height: 100 },
    maxSize: { width: Infinity, height: Infinity },
    ...overrides,
  })

const edges = (rect: Rect) => {
  const { x, y } = toTopLeft(rect, rect, viewport)
  return { left: x, top: y, right: x + rect.width, bottom: y + rect.height }
}

describe('offset conversion', () => {
  it('maps a zero offset to the centred top-left', () => {
    expect(toTopLeft({ x: 0, y: 0 }, start, viewport)).toEqual({ x: 300, y: 250 })
  })

  it('round-trips', () => {
    const offset = { x: -37, y: 91 }
    expect(toOffset(toTopLeft(offset, start, viewport), start, viewport)).toEqual(offset)
  })
})

describe('clampPosition', () => {
  const bounds = { size: start, viewport, headerHeight: 40 }

  it('leaves a reachable position alone', () => {
    expect(clampPosition({ x: 50, y: -50 }, bounds)).toEqual({ x: 50, y: -50 })
  })

  it('stops at the left and top edges', () => {
    expect(clampPosition({ x: -999, y: -999 }, bounds)).toEqual({ x: -300, y: -250 })
  })

  it('stops at the right edge and keeps the header above the bottom', () => {
    // y: top may reach 800 - 40 = 760, which is 510 below centre.
    expect(clampPosition({ x: 999, y: 999 }, bounds)).toEqual({ x: 300, y: 510 })
  })

  it('pins a window larger than the viewport to the top-left', () => {
    const size = { width: 1200, height: 900 }
    const offset = clampPosition({ x: 0, y: -999 }, { ...bounds, size })
    expect(toTopLeft(offset, size, viewport)).toEqual({ x: 0, y: 0 })
  })
})

describe('resizeRect', () => {
  it.each([
    ['e', { left: 300, top: 250, right: 750, bottom: 550 }],
    ['w', { left: 350, top: 250, right: 700, bottom: 550 }],
    ['s', { left: 300, top: 250, right: 700, bottom: 580 }],
    ['n', { left: 300, top: 280, right: 700, bottom: 550 }],
    ['se', { left: 300, top: 250, right: 750, bottom: 580 }],
    ['sw', { left: 350, top: 250, right: 700, bottom: 580 }],
    ['ne', { left: 300, top: 280, right: 750, bottom: 550 }],
    ['nw', { left: 350, top: 280, right: 700, bottom: 550 }],
  ] as const)('%s moves only the dragged edges', (direction, expected) => {
    expect(edges(resize({ direction, delta: { x: 50, y: 30 } }))).toEqual(expected)
  })

  it('stops at minSize without moving the opposite edge', () => {
    const rect = resize({ direction: 'w', delta: { x: 999, y: 0 } })
    expect(rect.width).toBe(200)
    expect(edges(rect).right).toBe(700)
  })

  it('stops at maxSize', () => {
    const rect = resize({
      delta: { x: 999, y: 999 },
      maxSize: { width: 450, height: 320 },
    })
    expect(rect).toMatchObject({ width: 450, height: 320 })
  })

  it('stops at the viewport edge', () => {
    const rect = resize({ direction: 'nw', delta: { x: -999, y: -999 } })
    expect(edges(rect)).toEqual({ left: 0, top: 0, right: 700, bottom: 550 })
  })

  it('does not clamp the axis that is not being resized', () => {
    const rect = resize({ direction: 'e', minSize: { width: 200, height: 500 } })
    expect(rect.height).toBe(300)
  })
})

describe('rubberBand', () => {
  it('follows only part of the way past the limit', () => {
    expect(rubberBand(200, 100)).toBe(130)
    expect(rubberBand(100, 100)).toBe(100)
  })
})

describe('fitSize', () => {
  it('caps a size to the viewport minus the margin', () => {
    expect(fitSize({ width: 5000, height: 100 }, viewport)).toEqual({
      width: 968,
      height: 100,
    })
  })
})
