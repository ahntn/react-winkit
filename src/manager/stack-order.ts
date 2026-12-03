/**
 * `order` is back to front. Raises a window as far as it may go: nothing moves across a
 * modal, and a modal never moves. Returns `order` itself when nothing changes.
 */
export const raise = (order: number[], id: number, isModal: (id: number) => boolean) => {
  const from = order.indexOf(id)
  if (from < 0 || isModal(id)) {
    return order
  }
  const others = order.filter((other) => other !== id)
  const barrier = others.findIndex((other, index) => index >= from && isModal(other))
  const to = barrier < 0 ? others.length : barrier
  return to === from ? order : [...others.slice(0, to), id, ...others.slice(to)]
}
