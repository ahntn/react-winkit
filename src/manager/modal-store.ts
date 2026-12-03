import { createActor, type ActorRefFrom } from 'xstate'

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

type EntryOptions = { isModal: boolean; shouldCloseOnEscape: boolean }

type StackRecord<Content> = {
  id: number
  content: Content
  isModal: boolean
  shouldCloseOnEscape: boolean
  actor: ActorRefFrom<typeof modalMachine>
  resolve: (result: ModalResult<unknown>) => void
}

/**
 * The stack, free of React and the DOM. `records` keeps mount order so React never moves
 * a window; `order` is the visual back-to-front order.
 *
 * Stack rules: a new entry goes on top; a modal entry never moves, and nothing moves
 * across it, because it blocks everything underneath.
 */
export function createModalStore<Content>() {
  const records = new Map<number, StackRecord<Content>>()
  let order: number[] = []
  let snapshot: StoreEntry<Content>[] = []
  let nextId = 1
  const listeners = new Set<() => void>()

  const emit = () => {
    snapshot = [...records.values()].map((record) => ({
      id: record.id,
      content: record.content,
      isModal: record.isModal,
      status: record.actor.getSnapshot().matches('open') ? 'open' : 'closing',
      layer: order.indexOf(record.id),
    }))
    listeners.forEach((listener) => listener())
  }

  const remove = (record: StackRecord<Content>) => {
    records.delete(record.id)
    order = order.filter((id) => id !== record.id)
    record.actor.stop()
  }

  const open = (content: Content) => {
    const id = nextId++
    const actor = createActor(modalMachine).start()
    const result = new Promise<ModalResult<unknown>>((resolve) => {
      const defaults = { isModal: true, shouldCloseOnEscape: true }
      records.set(id, { id, content, ...defaults, actor, resolve })
    })
    order = [...order, id]
    emit()
    return { id, result }
  }

  const send = (
    id: number,
    event: Parameters<ActorRefFrom<typeof modalMachine>['send']>[0],
  ) => {
    const record = records.get(id)
    if (!record) {
      return
    }
    record.actor.send(event)
    const state = record.actor.getSnapshot()
    if (state.matches('closed')) {
      remove(record)
      record.resolve(state.context.result)
    }
    emit()
  }

  /** What each <Modal> says about itself once it renders. */
  const configure = (id: number, options: EntryOptions) => {
    const record = records.get(id)
    if (!record) {
      return
    }
    record.shouldCloseOnEscape = options.shouldCloseOnEscape
    if (record.isModal !== options.isModal) {
      record.isModal = options.isModal
      emit()
    }
  }

  const bringToFront = (id: number) => {
    const from = order.indexOf(id)
    if (from < 0 || records.get(id)?.isModal) {
      return
    }
    const others = order.filter((other) => other !== id)
    const barrier = others.findIndex(
      (other, index) => index >= from && records.get(other)?.isModal,
    )
    const to = barrier < 0 ? others.length : barrier
    if (to !== from) {
      order = [...others.slice(0, to), id, ...others.slice(to)]
      emit()
    }
  }

  /** The topmost entry that is still open. */
  const getFrontId = () =>
    [...order]
      .reverse()
      .find((id) => records.get(id)?.actor.getSnapshot().matches('open'))

  /** Only the front entry hears Escape; if it ignores it, nothing behind closes. */
  const escape = () => {
    const front = records.get(getFrontId() ?? 0)
    if (front?.shouldCloseOnEscape) {
      send(front.id, { type: 'DISMISS' })
    }
  }

  const dismissAll = () => {
    records.forEach((record) => record.actor.send({ type: 'DISMISS' }))
    emit()
  }

  /** For when nothing will ever animate out: settle every promise now. */
  const destroy = () => {
    const pending = [...records.values()]
    pending.forEach((record) => {
      record.actor.send({ type: 'DISMISS' })
      const { result } = record.actor.getSnapshot().context
      remove(record)
      record.resolve(result)
    })
    emit()
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  return {
    open,
    close: (id: number, value: unknown) => send(id, { type: 'CLOSE', value }),
    dismiss: (id: number) => send(id, { type: 'DISMISS' }),
    exited: (id: number) => send(id, { type: 'EXITED' }),
    configure,
    bringToFront,
    getFrontId,
    escape,
    dismissAll,
    destroy,
    subscribe,
    getSnapshot: () => snapshot,
  }
}
