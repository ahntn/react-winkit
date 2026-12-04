import * as Dialog from '@radix-ui/react-dialog'
import { motion, useReducedMotion } from 'motion/react'

import { getLayerStyle } from './layer-style'
import { getPresence } from './motion-presets'

type ModalBackdropProps = {
  isModal: boolean
  hasBackdrop: boolean
  layer: number | undefined
}

export const ModalBackdrop = (props: ModalBackdropProps) => {
  const { isModal, hasBackdrop, layer } = props
  const presence = getPresence(useReducedMotion(), false)
  const style = getLayerStyle(layer)

  // Radix keeps the scroll lock inside the overlay, so a modal always renders one.
  if (isModal) {
    return (
      <Dialog.Overlay forceMount asChild>
        <motion.div
          className={hasBackdrop ? 'rw-backdrop' : 'rw-scroll-lock'}
          style={style}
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
    <motion.div
      className="rw-backdrop rw-backdrop--passive"
      aria-hidden
      style={style}
      {...presence}
    />
  )
}
