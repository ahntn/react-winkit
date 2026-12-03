import { useState } from 'react'

/**
 * The open flag has to be readable here: AnimatePresence needs to see the content leave
 * the tree, so Radix cannot keep this state to itself.
 */
export const useOpenState = (
  isOpen: boolean | undefined,
  isDefaultOpen: boolean | undefined,
  onOpenChange: ((isOpen: boolean) => void) | undefined,
) => {
  const [isUncontrolledOpen, setIsUncontrolledOpen] = useState(isDefaultOpen ?? false)

  const setIsOpen = (next: boolean) => {
    if (isOpen === undefined) {
      setIsUncontrolledOpen(next)
    }
    onOpenChange?.(next)
  }

  return [isOpen ?? isUncontrolledOpen, setIsOpen] as const
}
