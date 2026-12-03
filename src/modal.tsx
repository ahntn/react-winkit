import * as Dialog from '@radix-ui/react-dialog'

import { useOpenerFocus } from './hooks/use-opener-focus'
import { ModalBackdrop } from './modal-backdrop'
import type { ModalProps } from './modal-props'
import { ModalWindow } from './modal-window'

export function Modal(props: ModalProps) {
  const {
    isOpen,
    isDefaultOpen,
    onOpenChange,
    isModal = true,
    hasBackdrop = isModal,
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
        <ModalBackdrop isModal={isModal} hasBackdrop={hasBackdrop} />
        <div className="mk-viewport">
          <ModalWindow modalProps={props} focusHandlers={focusHandlers} />
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
