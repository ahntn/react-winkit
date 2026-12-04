import type { ManagedBinding } from './manager/managed-context'

type DismissRules = {
  isModal: boolean
  shouldCloseOnEscape: boolean
  managed: ManagedBinding | null
}

/** When Escape or an outside interaction may close this window. */
export const getDismissHandlers = (rules: DismissRules) => {
  const { isModal, shouldCloseOnEscape, managed } = rules

  return {
    onEscapeKeyDown: (event: Event) => {
      if (managed) {
        event.preventDefault()
        managed.escape()
      } else if (!shouldCloseOnEscape) {
        event.preventDefault()
      }
    },
    // A floating window must stay open when the user clicks elsewhere on the page.
    onInteractOutside: (event: Event) => {
      // Radix also counts a window stacked above as "outside". Without this, clicking
      // in that window would close the modal underneath it.
      const { target } = event
      const isOtherWindow =
        target instanceof Element && target.closest('.rw-modal') !== null
      if (!isModal || isOtherWindow) {
        event.preventDefault()
      }
    },
  }
}
