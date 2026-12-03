import type { ModalProps } from './modal-props'

const CASCADE_STEP = 32

/**
 * Offsets a managed floating window by its slot, so it does not open exactly over
 * another. A position given by the caller wins; modal dialogs stay centred.
 */
export const withCascade = (props: ModalProps, slot = 0): ModalProps => {
  const { isModal = true, position, defaultPosition } = props
  if (isModal || position !== undefined || defaultPosition !== undefined) {
    return props
  }
  const offset = slot * CASCADE_STEP
  return { ...props, defaultPosition: { x: offset, y: offset } }
}
