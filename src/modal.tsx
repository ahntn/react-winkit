import * as Dialog from '@radix-ui/react-dialog'

import { useOpenerFocus } from './hooks/use-opener-focus'
import { ModalBackdrop } from './modal-backdrop'
import type { ModalProps } from './modal-props'

export function Modal(props: ModalProps) {
  const {
    isOpen,
    isDefaultOpen,
    onOpenChange,
    title,
    description,
    children,
    isModal = true,
    hasBackdrop = isModal,
    shouldCloseOnEscape = true,
    initialFocus,
  } = props
  const focusHandlers = useOpenerFocus(initialFocus)

  // Radix props are `T | undefined`; with exactOptionalPropertyTypes we only pass what is set.
  const rootProps = {
    ...(isOpen !== undefined && { open: isOpen }),
    ...(isDefaultOpen !== undefined && { defaultOpen: isDefaultOpen }),
    ...(onOpenChange !== undefined && { onOpenChange }),
  }

  return (
    <Dialog.Root modal={isModal} {...rootProps}>
      <Dialog.Portal>
        {hasBackdrop && <ModalBackdrop isModal={isModal} />}
        <div className="mk-viewport">
          <Dialog.Content
            className="mk-modal"
            data-modal={isModal}
            // Radix does not set aria-modal itself. Omit it entirely for non-modal windows.
            aria-modal={isModal ? true : undefined}
            // No description: tell Radix that's intentional (silences its dev warning).
            // With a description, Radix wires aria-describedby itself, so we must not override it.
            {...(!description && { 'aria-describedby': undefined })}
            onEscapeKeyDown={(event) => {
              if (!shouldCloseOnEscape) {
                event.preventDefault()
              }
            }}
            // A floating window must stay open when the user clicks elsewhere on the page.
            onInteractOutside={(event) => {
              if (!isModal) {
                event.preventDefault()
              }
            }}
            {...focusHandlers}
          >
            <header className="mk-header">
              <Dialog.Title className="mk-title">{title}</Dialog.Title>
              <Dialog.Close className="mk-close" aria-label="Close">
                <span aria-hidden>×</span>
              </Dialog.Close>
            </header>
            {description ? (
              <Dialog.Description className="mk-description">
                {description}
              </Dialog.Description>
            ) : null}
            <div className="mk-body">{children}</div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
