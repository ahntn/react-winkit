import { createActor, type ActorRefFrom, type EventFromLogic } from 'xstate'

import { modalMachine } from './modal.machine'
import type { ModalResult } from './types'

export type StoreEntry<Content> = {
  id: number
  content: Content
  status: 'open' | 'closing'
  isModal: boolean
  /** Position in the stack, 0 at the back. */
  layer: number
}

export type EntryOptions = { isModal: boolean; shouldCloseOnEscape: boolean }

export type ModalEvent = EventFromLogic<typeof modalMachine>

type StackRecord<Content> = EntryOptions & {
  id: number
  content: Content
  actor: ActorRefFrom<typeof modalMachine>
  resolve: (result: ModalResult<unknown>) => void
}

/**
 * The entries and their order, with change notification. `records` keeps mount order so
 * React never moves a window; `order` is the visual back-to-front order.
 */
export function createRecords<Content>() {
  const records = new Map<number, StackRecord<Content>>()
  const listeners = new Set<() => void>()
  let order: number[] = []
  let snapshot: StoreEntry<Content>[] = []

  const isOpen = (id: number) =>
    records.get(id)?.actor.getSnapshot().matches('open') === true

  const emit = () => {
    snapshot = [...records.values()].map((record) => ({
      id: record.id,
      content: record.content,
      isModal: record.isModal,
      status: isOpen(record.id) ? 'open' : 'closing',
      layer: order.indexOf(record.id),
    }))
    listeners.forEach((listener) => listener())
  }

  const add = (id: number, content: Content) => {
    const actor = createActor(modalMachine).start()
    const result = new Promise<ModalResult<unknown>>((resolve) => {
      const defaults = { isModal: true, shouldCloseOnEscape: true }
      records.set(id, { id, content, ...defaults, actor, resolve })
    })
    order = [...order, id]
    return result
  }

  /** Forgets the entry and settles its promise with whatever the machine decided. */
  const settle = (record: StackRecord<Content>) => {
    const { result } = record.actor.getSnapshot().context
    records.delete(record.id)
    order = order.filter((id) => id !== record.id)
    record.actor.stop()
    record.resolve(result)
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  return {
    records,
    isOpen,
    emit,
    add,
    settle,
    subscribe,
    getOrder: () => order,
    setOrder: (next: number[]) => {
      order = next
    },
    getSnapshot: () => snapshot,
  }
}
