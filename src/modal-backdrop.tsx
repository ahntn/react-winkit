import * as Dialog from '@radix-ui/react-dialog'

type ModalBackdropProps = {
  isModal: boolean
  hasBackdrop: boolean
}

export function ModalBackdrop(props: ModalBackdropProps) {
  const { isModal, hasBackdrop } = props

  // Radix keeps the scroll lock inside the overlay, so a modal always renders one.
  if (isModal) {
    return <Dialog.Overlay className={hasBackdrop ? 'mk-backdrop' : 'mk-scroll-lock'} />
  }
  if (!hasBackdrop) {
    return null
  }
  // Radix renders no overlay for non-modal dialogs, so we draw a click-through one.
  return <div className="mk-backdrop mk-backdrop--passive" aria-hidden />
}
