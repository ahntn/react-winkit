import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'motion/react'

import { useGeometryGestures } from './hooks/use-geometry-gestures'
import type { useOpenerFocus } from './hooks/use-opener-focus'
import { useWindowGeometry } from './hooks/use-window-geometry'
import type { ModalProps } from './modal-props'
import { ResizeHandles } from './resize-handles'

type ModalWindowProps = {
  modalProps: ModalProps
  focusHandlers: ReturnType<typeof useOpenerFocus>
}

/**
 * Mounted only while open, so uncontrolled geometry starts fresh on every open and the
 * window resize listener exists only while there is a window.
 */
export function ModalWindow(props: ModalWindowProps) {
  const { modalProps, focusHandlers } = props
  const {
    title,
    description,
    children,
    isModal = true,
    shouldCloseOnEscape = true,
  } = modalProps
  const geometry = useWindowGeometry(modalProps)
  const { style, windowRef, headerRef } = geometry
  const { dragHandlers, getResizeHandlers } = useGeometryGestures(geometry, modalProps)

  return (
    <Dialog.Content
      asChild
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
      <motion.div ref={windowRef} className="mk-modal" data-modal={isModal} style={style}>
        <header ref={headerRef} className="mk-header" {...dragHandlers}>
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
        <ResizeHandles getHandlers={getResizeHandlers} />
      </motion.div>
    </Dialog.Content>
  )
}
