import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence } from 'motion/react'
import { useContext, useLayoutEffect, useRef } from 'react'

import { useOpenState } from './hooks/use-open-state'
import { useOpenerFocus } from './hooks/use-opener-focus'
import { ManagedContext } from './manager/managed-context'
import { ModalBackdrop } from './modal-backdrop'
import type { ModalProps } from './modal-props'
import { ModalWindow } from './modal-window'
import { getLayerStyle } from './layer-style'

export function Modal(props: ModalProps) {
  const {
    isOpen,
    isDefaultOpen,
    onOpenChange,
    isModal = true,
    hasBackdrop = isModal,
    shouldCloseOnEscape = true,
    initialFocus,
  } = props
  // Inside <ModalProvider> the manager owns the open state.
  const managed = useContext(ManagedContext)
  const [isShown, setIsShown] = useOpenState(
    managed ? managed.isOpen : isOpen,
    isDefaultOpen,
    (next) => {
      if (!next) {
        managed?.dismiss()
      }
      onOpenChange?.(next)
    },
  )
  const configure = managed?.configure
  useLayoutEffect(
    () => configure?.({ isModal, shouldCloseOnEscape }),
    [configure, isModal, shouldCloseOnEscape],
  )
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
