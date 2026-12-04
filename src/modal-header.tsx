import * as Dialog from '@radix-ui/react-dialog'
import { useId, type DOMAttributes, type ReactNode, type Ref } from 'react'

type ModalHeaderProps = {
  title: ReactNode
  isMaximized: boolean
  /** Absent when the window cannot be maximized. */
  toggleMaximize: (() => void) | undefined
  closeRef: Ref<HTMLButtonElement>
  /** Absent when the window cannot be moved (sheet layout). */
  dragHandlers: DOMAttributes<HTMLElement> | undefined
  keyboardHandlers: DOMAttributes<HTMLButtonElement> | undefined
}

export const ModalHeader = (props: ModalHeaderProps) => {
  const { title, closeRef, dragHandlers, keyboardHandlers } = props
  const { isMaximized, toggleMaximize } = props
  const hintId = useId()

  return (
    // Not a <header>: outside a sectioning element it is a page banner, once per window.
    <div
      className="rw-header"
      {...dragHandlers}
      onDoubleClick={(event) => {
        // Buttons act on their own; only the bare title bar toggles.
        if (!(event.target instanceof Element && event.target.closest('button'))) {
          toggleMaximize?.()
        }
      }}
    >
      <Dialog.Title className="rw-title">{title}</Dialog.Title>
      <div className="rw-actions">
        {keyboardHandlers ? (
          <button
            type="button"
            className="rw-button"
            aria-label="Move or resize"
            aria-describedby={hintId}
            {...keyboardHandlers}
          >
            <span aria-hidden>✥</span>
            <span id={hintId} hidden>
              Arrow keys move. Shift and arrow keys resize.
            </span>
          </button>
        ) : null}
        {toggleMaximize ? (
          <button
            type="button"
            className="rw-button"
            aria-label={isMaximized ? 'Restore size' : 'Maximize'}
            onClick={toggleMaximize}
          >
            <span aria-hidden>{isMaximized ? '❐' : '□'}</span>
          </button>
        ) : null}
        <Dialog.Close ref={closeRef} className="rw-button" aria-label="Close">
          <span aria-hidden>×</span>
        </Dialog.Close>
      </div>
    </div>
  )
}
