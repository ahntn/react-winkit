import { useRef, type RefObject } from 'react'

/**
 * Radix only restores focus to its own <Dialog.Trigger>. We open from arbitrary code
 * (and later from the manager), so we remember whatever had focus when the dialog
 * opened and put focus back there ourselves.
 */
export function useOpenerFocus(
  initialFocus: RefObject<HTMLElement | null> | undefined,
  fallbackFocus: RefObject<HTMLElement | null>,
) {
  const openerRef = useRef<HTMLElement | null>(null)

  const onOpenAutoFocus = (event: Event) => {
    // Runs before focus moves, so activeElement is still the opener.
    const active = document.activeElement
    openerRef.current =
      active instanceof HTMLElement && active !== document.body ? active : null
    // Without this, Radix would focus the "Move or resize" button, which comes first.
    const target = initialFocus?.current ?? fallbackFocus.current
    if (target) {
      event.preventDefault()
      target.focus()
    }
  }

  const onCloseAutoFocus = (event: Event) => {
    // Preventing default stops Radix from focusing its (absent) trigger.
    event.preventDefault()
    const opener = openerRef.current
    openerRef.current = null
    if (opener?.isConnected) {
      opener.focus()
    }
  }

  return { onOpenAutoFocus, onCloseAutoFocus }
}
