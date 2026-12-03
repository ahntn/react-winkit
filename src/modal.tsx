import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence } from 'motion/react'
import { useRef } from 'react'

import { useOpenState } from './hooks/use-open-state'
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
  const [isShown, setIsShown] = useOpenState(isOpen, isDefaultOpen, onOpenChange)
  const closeRef = useRef<HTMLButtonElement>(null)
  const focusHandlers = useOpenerFocus(initialFocus, closeRef)

  return (
    <Dialog.Root modal={isModal} open={isShown} onOpenChange={setIsShown}>
      {/* forceMount hands mounting to AnimatePresence, so exit animations can run. */}
      <AnimatePresence>
        {isShown ? (
          <Dialog.Portal key="portal" forceMount>
            <ModalBackdrop isModal={isModal} hasBackdrop={hasBackdrop} />
            <div className="mk-viewport">
              <ModalWindow
                modalProps={props}
                focusHandlers={focusHandlers}
                closeRef={closeRef}
              />
            </div>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  )
}
