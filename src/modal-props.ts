import type { ReactNode, RefObject } from 'react'

export type ModalProps = {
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
  /** Close on Escape. Default `true`. */
  shouldCloseOnEscape?: boolean
  /** Element to focus on open. Defaults to the first focusable element. */
  initialFocus?: RefObject<HTMLElement | null>
}
