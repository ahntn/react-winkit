import { withCascade } from './cascade'

describe('withCascade', () => {
  it('leaves a modal dialog unchanged', () => {
    const props = { title: 'Test', isModal: true }
    expect(withCascade(props, 2)).toBe(props)
  })

  it('leaves a window with an explicit position unchanged', () => {
    const props = { title: 'Test', isModal: false, position: { x: 10, y: 10 } }
    expect(withCascade(props, 2)).toBe(props)
  })

  it('leaves a window with an explicit defaultPosition unchanged', () => {
    const props = { title: 'Test', isModal: false, defaultPosition: { x: 10, y: 10 } }
    expect(withCascade(props, 2)).toBe(props)
  })

  it('offsets a free window by slot * CASCADE_STEP', () => {
    const props = { title: 'Test', isModal: false }
    expect(withCascade(props, 3).defaultPosition).toEqual({ x: 96, y: 96 })
  })

  it('slot 0 results in a zero offset', () => {
    const props = { title: 'Test', isModal: false }
    expect(withCascade(props, 0).defaultPosition).toEqual({ x: 0, y: 0 })
  })

  it('defaults slot to 0 when omitted', () => {
    const props = { title: 'Test', isModal: false }
    expect(withCascade(props).defaultPosition).toEqual({ x: 0, y: 0 })
  })
})
