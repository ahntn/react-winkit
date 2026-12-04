import type { ModalProps } from './modal-props'
import { withCascade } from './cascade'

const props = (overrides: Partial<ModalProps>): ModalProps =>
  ({ title: 'Test', children: null, ...overrides }) as ModalProps

describe('withCascade', () => {
  it('leaves a modal dialog unchanged', () => {
    const p = props({ isModal: true })
    expect(withCascade(p, 2)).toBe(p)
  })

  it('leaves a window with an explicit position unchanged', () => {
    const p = props({ isModal: false, position: { x: 10, y: 10 } })
    expect(withCascade(p, 2)).toBe(p)
  })

  it('leaves a window with an explicit defaultPosition unchanged', () => {
    const p = props({ isModal: false, defaultPosition: { x: 10, y: 10 } })
    expect(withCascade(p, 2)).toBe(p)
  })

  it('offsets a free window by slot * CASCADE_STEP', () => {
    expect(withCascade(props({ isModal: false }), 3).defaultPosition).toEqual({
      x: 96,
      y: 96,
    })
  })

  it('slot 0 results in a zero offset', () => {
    expect(withCascade(props({ isModal: false }), 0).defaultPosition).toEqual({
      x: 0,
      y: 0,
    })
  })

  it('defaults slot to 0 when omitted', () => {
    expect(withCascade(props({ isModal: false })).defaultPosition).toEqual({ x: 0, y: 0 })
  })
})
