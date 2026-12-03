import * as Dialog from '@radix-ui/react-dialog'
import { useId, type DOMAttributes, type ReactNode, type Ref } from 'react'

type ModalHeaderProps = {
  title: ReactNode
  headerRef: Ref<HTMLElement>
  closeRef: Ref<HTMLButtonElement>
  /** Absent when the window cannot be moved (sheet layout). */
  dragHandlers: DOMAttributes<HTMLElement> | undefined
  keyboardHandlers: DOMAttributes<HTMLButtonElement> | undefined
}

export function ModalHeader(props: ModalHeaderProps) {
  const { title, headerRef, closeRef, dragHandlers, keyboardHandlers } = props
  const hintId = useId()

  return (
    <header ref={headerRef} className="mk-header" {...dragHandlers}>
      <Dialog.Title className="mk-title">{title}</Dialog.Title>
      <div className="mk-actions">
        {keyboardHandlers ? (
          <button
            type="button"
            className="mk-button"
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
        <Dialog.Close ref={closeRef} className="mk-button" aria-label="Close">
          <span aria-hidden>×</span>
        </Dialog.Close>
      </div>
    </header>
  )
}
