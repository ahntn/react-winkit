import { useRef, type RefObject } from 'react'

/**
 * Radix only restores focus to its own <Dialog.Trigger>. We open from arbitrary code
 * (and later from the manager), so we remember whatever had focus when the dialog
 * opened and put focus back there ourselves.
 */
export const useOpenerFocus = (
  initialFocus: RefObject<HTMLElement | null> | undefined,
  fallbackFocus: RefObject<HTMLElement | null>,
  preferredOpeners: HTMLElement[] = [],
) => {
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
    const candidates = [...preferredOpeners, openerRef.current]
    openerRef.current = null
    // Focus that already moved elsewhere (another window, the page) stays there.
    const active = document.activeElement
    const closing = event.target
    const isElsewhere =
      active !== null &&
      active !== document.body &&
      !(closing instanceof Node && closing.contains(active))
    if (!isElsewhere) {
      candidates.find((candidate) => candidate?.isConnected)?.focus()
    }
  }

  return { onOpenAutoFocus, onCloseAutoFocus }
}
