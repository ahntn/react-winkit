import { raise } from './stack-order'

const noModal = () => false
const isModal = (id: number) => id === 99

describe('raise', () => {
  it('returns the same array when the id is not in order', () => {
    const order = [1, 2, 3]
    expect(raise(order, 9, noModal)).toBe(order)
  })

  it('returns the same array when the id belongs to a modal', () => {
    const order = [1, 99]
    expect(raise(order, 99, isModal)).toBe(order)
  })

  it('returns the same array when the window is already at the front', () => {
    const order = [1, 2, 3]
    expect(raise(order, 3, noModal)).toBe(order)
  })

  it('raises a window to the front when no modals exist', () => {
    expect(raise([1, 2, 3], 1, noModal)).toEqual([2, 3, 1])
  })

  it('stops below a modal barrier', () => {
    // order back-to-front: 1, 2, modal(99), 3
    expect(raise([1, 2, 99, 3], 1, isModal)).toEqual([2, 1, 99, 3])
  })

  it('does not move a window that is already just below the modal', () => {
    const order = [1, 2, 99, 3]
    expect(raise(order, 2, isModal)).toBe(order)
  })
})
