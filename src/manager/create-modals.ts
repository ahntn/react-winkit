import { createElement, type ReactNode } from 'react'

import type { createModalStore } from './modal-store'
import type { Modals } from './modals-context'
import type { ModalControls, ModalResult } from './types'

export type ManagedContent = {
  render: () => ReactNode
  openers: HTMLElement[]
}

export type ModalStore = ReturnType<typeof createModalStore<ManagedContent>>

const getFocused = () => {
  const active = document.activeElement
  return active instanceof HTMLElement && active !== document.body ? active : null
}

export const createModals = (store: ModalStore): Modals => {
  const open: Modals['open'] = (component, props, options) => {
    // If this opener disappears, fall back to wherever the window below came from.
    const below = store.getSnapshot().find((entry) => entry.id === store.getFrontId())
    const opener = options?.opener ?? getFocused()
    const openers = [...(opener ? [opener] : []), ...(below?.content.openers ?? [])]

    // The id is only known after store.open, but controls run later than that.
    const controls: ModalControls<unknown> = {
      close: (value) => store.close(id, value),
      dismiss: () => store.dismiss(id),
    }
    const { id, result } = store.open({
      openers,
      render: () => createElement(component, { ...props, ...controls }),
    })
    // The store is untyped about values; `close` is the only way one gets in, and the
    // component's own props type it.
    return result as Promise<ModalResult<never>>
  }

  return { open, dismissAll: store.dismissAll }
}
