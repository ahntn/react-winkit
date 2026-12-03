import { createRecords, type EntryOptions, type ModalEvent } from './modal-records'
import { raise } from './stack-order'

export type { StoreEntry } from './modal-records'

/**
 * The stack, free of React and the DOM.
 *
 * Stack rules: a new entry goes on top; a modal entry never moves, and nothing moves
 * across it, because it blocks everything underneath.
 */
export const createModalStore = <Content>() => {
  const stack = createRecords<Content>()
  const { records, emit } = stack
  let nextId = 1

  const open = (content: Content) => {
    const id = nextId++
    const result = stack.add(id, content)
    emit()
    return { id, result }
  }

  const send = (id: number, event: ModalEvent) => {
    const record = records.get(id)
    if (!record) {
      return
    }
    record.actor.send(event)
    if (record.actor.getSnapshot().matches('closed')) {
      stack.settle(record)
    }
    emit()
  }

  const bringToFront = (id: number) => {
    const order = stack.getOrder()
    const next = raise(order, id, (other) => records.get(other)?.isModal === true)
    if (next !== order) {
      stack.setOrder(next)
      emit()
    }
  }

  return {
    open,
    close: (id: number, value: unknown) => send(id, { type: 'CLOSE', value }),
    dismiss: (id: number) => send(id, { type: 'DISMISS' }),
    exited: (id: number) => send(id, { type: 'EXITED' }),
    bringToFront,
    ...createStackCommands(stack, send),
    subscribe: stack.subscribe,
    getSnapshot: stack.getSnapshot,
  }
}

/** Operations that look at the stack as a whole, plus per-entry settings. */
function createStackCommands<Content>(
  stack: ReturnType<typeof createRecords<Content>>,
  send: (id: number, event: ModalEvent) => void,
) {
  const { records, emit } = stack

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

  /** The topmost entry that is still open. */
  const getFrontId = () => [...stack.getOrder()].reverse().find(stack.isOpen)

  /** Only the front entry hears Escape; if it ignores it, nothing behind closes. */
  const escape = () => {
    const frontId = getFrontId()
    if (frontId === undefined) {
      return
    }
    const front = records.get(frontId)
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
      stack.settle(record)
    })
    emit()
  }

  return { configure, getFrontId, escape, dismissAll, destroy }
}
