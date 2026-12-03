import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence } from 'motion/react'
import { useRef } from 'react'

import { useModalState } from './hooks/use-modal-state'
import { useOpenerFocus } from './hooks/use-opener-focus'
import { getLayerStyle } from './layer-style'
import { ModalBackdrop } from './modal-backdrop'
import type { ModalProps } from './modal-props'
import { ModalWindow } from './modal-window'

export const Modal = (props: ModalProps) => {
  const { isModal = true, hasBackdrop = isModal, initialFocus } = props
  const { managed, isShown, setIsShown } = useModalState(props)
  const closeRef = useRef<HTMLButtonElement>(null)
  const focusHandlers = useOpenerFocus(initialFocus, closeRef, managed?.openers)

  return (
    <Dialog.Root modal={isModal} open={isShown} onOpenChange={setIsShown}>
      {/* forceMount hands mounting to AnimatePresence, so exit animations can run. */}
      <AnimatePresence onExitComplete={() => managed?.exited()}>
        {isShown ? (
          <Dialog.Portal key="portal" forceMount>
            <ModalBackdrop
              isModal={isModal}
              hasBackdrop={hasBackdrop}
              layer={managed?.layer}
            />
            <div className="mk-viewport" style={getLayerStyle(managed?.layer)}>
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
