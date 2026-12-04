import type { DOMAttributes } from 'react'

import type { ResizeDirection } from './geometry'

const DIRECTIONS: ResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']

type ResizeHandlesProps = {
  getHandlers: (direction: ResizeDirection) => DOMAttributes<HTMLDivElement>
}

export const ResizeHandles = (props: ResizeHandlesProps) => {
  const { getHandlers } = props

  // Pointer-only, so hidden from assistive tech. Keyboard resizing is milestone 3.
  return DIRECTIONS.map((direction) => (
    <div
      key={direction}
      className={`rw-resize rw-resize--${direction}`}
      data-direction={direction}
      aria-hidden
      {...getHandlers(direction)}
    />
  ))
}
