import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'

import { createModals, type ManagedContent } from './create-modals'
import { ManagedEntry } from './managed-entry'
import { createModalStore } from './modal-store'
import { ModalsContext } from './modals-context'

type ModalProviderProps = {
  children: ReactNode
}

export const ModalProvider = (props: ModalProviderProps) => {
  const { children } = props
  const [store] = useState(() => createModalStore<ManagedContent>())
  const [modals] = useState(() => createModals(store))
  const entries = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  )

  useEffect(() => store.destroy, [store])

  return (
    <ModalsContext.Provider value={modals}>
      {children}
      {entries.map((entry) => (
        <ManagedEntry key={entry.id} store={store} entry={entry} />
      ))}
    </ModalsContext.Provider>
  )
}
