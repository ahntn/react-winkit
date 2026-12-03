import * as Dialog from '@radix-ui/react-dialog'
import { motion, useReducedMotion } from 'motion/react'
import { useContext, type RefObject } from 'react'

import { useGeometryGestures } from './hooks/use-geometry-gestures'
import { useKeyboardGeometry } from './hooks/use-keyboard-geometry'
import { useMediaQuery } from './hooks/use-media-query'
import type { useOpenerFocus } from './hooks/use-opener-focus'
import { useWindowGeometry } from './hooks/use-window-geometry'
import { ManagedContext } from './manager/managed-context'
import { ModalHeader } from './modal-header'
import type { ModalProps } from './modal-props'
import { getPresence } from './motion-presets'
import { ResizeHandles } from './resize-handles'

const DEFAULT_SHEET_BREAKPOINT = 640

type ModalWindowProps = {
  modalProps: ModalProps
  focusHandlers: ReturnType<typeof useOpenerFocus>
  closeRef: RefObject<HTMLButtonElement | null>
}

/**
 * Mounted only while open, so uncontrolled geometry starts fresh on every open and the
 * window resize listener exists only while there is a window.
 */
export function ModalWindow(props: ModalWindowProps) {
  const { modalProps, focusHandlers, closeRef } = props
  const {
    title,
    description,
    children,
    isModal = true,
    shouldCloseOnEscape = true,
    sheetBreakpoint = DEFAULT_SHEET_BREAKPOINT,
  } = modalProps
  // "Below the breakpoint": 640 means 639px and narrower. 0 never matches.
  const isSheet = useMediaQuery(`(max-width: ${sheetBreakpoint - 1}px)`)
  const geometry = useWindowGeometry(modalProps, isSheet)
  const { style, windowRef, headerRef } = geometry
  const { dragHandlers, getResizeHandlers } = useGeometryGestures(geometry, modalProps)
  const keyboardHandlers = useKeyboardGeometry(geometry, modalProps)
  const presence = getPresence(useReducedMotion(), true)
  const managed = useContext(ManagedContext)

  return (
    <Dialog.Content
      forceMount
      asChild
      // Radix does not set aria-modal itself. Omit it entirely for non-modal windows.
      aria-modal={isModal ? true : undefined}
      // No description: tell Radix that's intentional (silences its dev warning).
      // With a description, Radix wires aria-describedby itself, so we must not override it.
      {...(!description && { 'aria-describedby': undefined })}
      onEscapeKeyDown={(event) => {
        if (managed) {
          event.preventDefault()
          managed.escape()
        } else if (!shouldCloseOnEscape) {
          event.preventDefault()
        }
      }}
      // A floating window must stay open when the user clicks elsewhere on the page.
      onInteractOutside={(event) => {
        // Radix also counts a window stacked above as "outside". Without this, clicking
        // in that window would close the modal underneath it.
        const { target } = event
        const isOtherWindow =
          target instanceof Element && target.closest('.mk-modal') !== null
        if (!isModal || isOtherWindow) {
          event.preventDefault()
        }
      }}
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
        style={style}
        {...presence}
      >
        <ModalHeader
          title={title}
          headerRef={headerRef}
          closeRef={closeRef}
          dragHandlers={isSheet ? undefined : dragHandlers}
          keyboardHandlers={isSheet ? undefined : keyboardHandlers}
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
        {isSheet ? null : <ResizeHandles getHandlers={getResizeHandlers} />}
      </motion.div>
    </Dialog.Content>
  )
}
