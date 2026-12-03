import { createContext, type ComponentType } from 'react'

import type { ModalControls, ModalResult, OpenOptions } from './types'

export type Modals = {
  /** The component must render a <Modal>, or its promise never settles. */
  open: <Props extends object, Value>(
    component: ComponentType<Props & ModalControls<Value>>,
    props: Props,
    options?: OpenOptions,
  ) => Promise<ModalResult<Value>>
  dismissAll: () => void
}

export const ModalsContext = createContext<Modals | null>(null)
