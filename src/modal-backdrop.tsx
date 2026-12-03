import * as Dialog from '@radix-ui/react-dialog'
import { motion, useReducedMotion } from 'motion/react'

import { getPresence } from './motion-presets'

type ModalBackdropProps = {
  isModal: boolean
  hasBackdrop: boolean
}

export function ModalBackdrop(props: ModalBackdropProps) {
  const { isModal, hasBackdrop } = props
  const presence = getPresence(useReducedMotion(), false)

  // Radix keeps the scroll lock inside the overlay, so a modal always renders one.
  if (isModal) {
    return (
      <Dialog.Overlay forceMount asChild>
        <motion.div
          className={hasBackdrop ? 'mk-backdrop' : 'mk-scroll-lock'}
          {...presence}
        />
      </Dialog.Overlay>
    )
  }
  if (!hasBackdrop) {
    return null
  }
  // Radix renders no overlay for non-modal dialogs, so we draw a click-through one.
  return (
    <motion.div className="mk-backdrop mk-backdrop--passive" aria-hidden {...presence} />
  )
}
