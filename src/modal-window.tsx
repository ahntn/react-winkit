import * as Dialog from '@radix-ui/react-dialog'
import { motion, useReducedMotion } from 'motion/react'
import { useContext, type RefObject } from 'react'

import { withCascade } from './cascade'
import { getDismissHandlers } from './dismiss-handlers'
import type { useOpenerFocus } from './hooks/use-opener-focus'
import { useWindowControls } from './hooks/use-window-controls'
import { ManagedContext } from './manager/managed-context'
import { ModalHeader } from './modal-header'
import type { ModalProps } from './modal-props'
import { getPresence } from './motion-presets'
import { ResizeHandles } from './resize-handles'

type ModalWindowProps = {
  modalProps: ModalProps
  focusHandlers: ReturnType<typeof useOpenerFocus>
  closeRef: RefObject<HTMLButtonElement | null>
}

/**
 * Mounted only while open, so uncontrolled geometry starts fresh on every open and the
 * window resize listener exists only while there is a window.
 */
export const ModalWindow = (props: ModalWindowProps) => {
  const { modalProps, focusHandlers, closeRef } = props
  const { title, description, children } = modalProps
  const { isModal = true, shouldCloseOnEscape = true } = modalProps
  const managed = useContext(ManagedContext)
  const controls = useWindowControls(withCascade(modalProps, managed?.slot))
  const { isSheet, isMaximized, isFixed, style, windowRef } = controls
  const presence = getPresence(useReducedMotion(), true)

  return (
    <Dialog.Content
      forceMount
      asChild
      // Radix does not set aria-modal itself. Omit it entirely for non-modal windows.
      aria-modal={isModal ? true : undefined}
      // No description: tell Radix that's intentional (silences its dev warning).
      // With a description, Radix wires aria-describedby itself, so we must not override it.
      {...(!description && { 'aria-describedby': undefined })}
      {...getDismissHandlers({ isModal, shouldCloseOnEscape, managed })}
      {...focusHandlers}
    >
      <motion.div
        ref={windowRef}
        className="mk-modal"
        data-modal={isModal}
        data-mk-id={managed?.id}
        // Capture, so it still counts when content stops propagation.
        onPointerDownCapture={managed?.bringToFront}
        onFocusCapture={managed?.bringToFront}
        // The sheet is pure CSS over the same element, so geometry survives rotation.
        data-sheet={isSheet || undefined}
        data-maximized={isMaximized || undefined}
        style={style}
        {...presence}
      >
        <ModalHeader
          title={title}
          isMaximized={isMaximized}
          toggleMaximize={controls.toggleMaximize}
          closeRef={closeRef}
          dragHandlers={isFixed ? undefined : controls.dragHandlers}
          keyboardHandlers={isFixed ? undefined : controls.keyboardHandlers}
        />
        {description ? (
          <Dialog.Description className="mk-description">
            {description}
          </Dialog.Description>
        ) : null}
        {/* A <Modal> nested in the content is an ordinary one, not the managed entry. */}
        <ManagedContext.Provider value={null}>
          <div className="mk-body">{children}</div>
        </ManagedContext.Provider>
        {isFixed ? null : <ResizeHandles getHandlers={controls.getResizeHandlers} />}
      </motion.div>
    </Dialog.Content>
  )
}
