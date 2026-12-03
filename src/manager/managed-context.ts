import { createContext } from 'react'

/** What the manager wires into the <Modal> that an opened component renders. */
export type ManagedBinding = {
  id: number
  isOpen: boolean
  layer: number
  slot: number
  /** Focus targets in order of preference; the first still on the page wins. */
  openers: HTMLElement[]
  dismiss: () => void
  exited: () => void
  escape: () => void
  bringToFront: () => void
  configure: (options: { isModal: boolean; shouldCloseOnEscape: boolean }) => void
}

/** `null` outside the manager, and again inside a managed window's content. */
export const ManagedContext = createContext<ManagedBinding | null>(null)
