import type { ReactNode, RefObject } from 'react'

import type { Position, Rect, Size } from './geometry'

/** `move` while dragging, `resize` while resizing, `end` once the change is final. */
export type GeometryPhase = 'move' | 'resize' | 'end'

export type GeometryProps = {
  /** Controlled offset from the centred placement. `{ x: 0, y: 0 }` is centred. */
  position?: Position
  defaultPosition?: Position
  /** Controlled size. `null` sizes to the content. */
  size?: Size | null
  defaultSize?: Size
  /** Limits for user resizing. Default minimum 240 x 160, no maximum but the screen. */
  minSize?: Size
  maxSize?: Size
  onGeometryChange?: (rect: Rect, phase: GeometryPhase) => void
}

export type ModalProps = GeometryProps & {
  /** Controlled open state. Pair with `onOpenChange`. */
  isOpen?: boolean
  /** Initial open state when uncontrolled. */
  isDefaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void

  /** Rendered in the header and used as the dialog's accessible name. */
  title: ReactNode
  /** Optional. When set, it becomes the dialog's accessible description. */
  description?: ReactNode
  children: ReactNode

  /**
   * `true` (default): blocks the page. Focus is trapped, the page behind is hidden
   * from assistive tech, and scrolling is locked.
   * `false`: a floating window. None of those restrictions apply.
   */
  isModal?: boolean
  /** Dim the page behind. Defaults to the value of `isModal`. */
  hasBackdrop?: boolean
  /**
   * Adds a header button (and header double-click) that fills the screen and restores
   * the previous position and size. Default `false`.
   */
  canMaximize?: boolean
  /** Close on Escape. Default `true`. */
  shouldCloseOnEscape?: boolean
  /**
   * Viewports narrower than this show a full-screen sheet that cannot be moved or
   * resized. Default 640; `0` turns the sheet off.
   */
  sheetBreakpoint?: number
  /** Element to focus on open. Defaults to the close button. */
  initialFocus?: RefObject<HTMLElement | null>
}
