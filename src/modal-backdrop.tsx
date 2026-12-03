import * as Dialog from '@radix-ui/react-dialog'

type ModalBackdropProps = {
  isModal: boolean
}

export function ModalBackdrop(props: ModalBackdropProps) {
  const { isModal } = props

  if (isModal) {
    return <Dialog.Overlay className="mk-backdrop" />
  }
  // Radix renders no overlay for non-modal dialogs, so we draw a click-through one.
  return <div className="mk-backdrop mk-backdrop--passive" aria-hidden />
}
