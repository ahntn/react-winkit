/** How an opened modal ended. */
export type ModalResult<Value> =
  { status: 'closed'; value: Value } | { status: 'dismissed' }

/** Passed by the manager to every component it opens, alongside your own props. */
export type ModalControls<Value> = {
  /** Finish with a value. */
  close: (value: Value) => void
  /** Finish without one, like Escape or the close button. */
  dismiss: () => void
}

export type OpenOptions = {
  /**
   * Where focus returns. Defaults to the focused element, but some browsers do not focus
   * a button on click, so pass it when you have it.
   */
  opener?: HTMLElement | null
}
