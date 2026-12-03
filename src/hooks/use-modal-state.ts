import { useContext, useLayoutEffect } from 'react'

import { ManagedContext } from '../manager/managed-context'
import type { ModalProps } from '../modal-props'
import { useOpenState } from './use-open-state'

/** Open state for a standalone or managed modal. */
export const useModalState = (props: ModalProps) => {
  const { isOpen, isDefaultOpen, onOpenChange } = props
  const { isModal = true, shouldCloseOnEscape = true } = props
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

  return { managed, isShown, setIsShown }
}
