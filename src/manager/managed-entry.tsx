import { useMemo } from 'react'

import type { ManagedContent, ModalStore } from './create-modals'
import { ManagedContext, type ManagedBinding } from './managed-context'
import type { StoreEntry } from './modal-store'

type ManagedEntryProps = {
  store: ModalStore
  entry: StoreEntry<ManagedContent>
}

export const ManagedEntry = (props: ManagedEntryProps) => {
  const { store, entry } = props
  const { id, status, layer, slot, content } = entry

  const binding = useMemo<ManagedBinding>(
    () => ({
      id,
      isOpen: status === 'open',
      layer,
      slot,
      openers: content.openers,
      dismiss: () => store.dismiss(id),
      // Radix restores focus in a timeout after unmounting. Queue behind it, so that
      // focus is already back when the caller's promise resolves.
      exited: () => setTimeout(() => store.exited(id)),
      // Radix tells the last *mounted* layer about Escape. After a bring-to-front that
      // is not the front window, so the store decides who closes.
      escape: store.escape,
      bringToFront: () => store.bringToFront(id),
      configure: (options) => store.configure(id, options),
    }),
    [store, id, status, layer, slot, content],
  )

  return (
    <ManagedContext.Provider value={binding}>{content.render()}</ManagedContext.Provider>
  )
}
