import { assign, setup } from 'xstate'

import type { ModalResult } from './types'

type ModalEvent =
  { type: 'CLOSE'; value: unknown } | { type: 'DISMISS' } | { type: 'EXITED' }

/**
 * The life of one managed modal. `closing` is the exit animation: the result is already
 * decided, so a second CLOSE or DISMISS is ignored.
 */
export const modalMachine = setup({
  types: {
    context: {} as { result: ModalResult<unknown> },
    events: {} as ModalEvent,
  },
}).createMachine({
  initial: 'open',
  context: { result: { status: 'dismissed' } },
  states: {
    open: {
      on: {
        CLOSE: {
          target: 'closing',
          actions: assign({
            result: ({ event }) => ({ status: 'closed', value: event.value }),
          }),
        },
        DISMISS: { target: 'closing' },
      },
    },
    closing: { on: { EXITED: { target: 'closed' } } },
    closed: { type: 'final' },
  },
})
