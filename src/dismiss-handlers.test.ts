import { getDismissHandlers } from './dismiss-handlers'

const preventDefault = vi.fn()
const mockEvent = (target?: Element) =>
  ({ preventDefault, target: target ?? null }) as unknown as Event

beforeEach(() => preventDefault.mockClear())

describe('onEscapeKeyDown', () => {
  it('delegates to managed.escape and prevents default when managed', () => {
    const escape = vi.fn()
    const { onEscapeKeyDown } = getDismissHandlers({
      isModal: true,
      shouldCloseOnEscape: true,
      managed: { escape } as never,
    })
    onEscapeKeyDown(mockEvent())
    expect(escape).toHaveBeenCalledOnce()
    expect(preventDefault).toHaveBeenCalledOnce()
  })

  it('prevents default when shouldCloseOnEscape is false (unmanaged)', () => {
    const { onEscapeKeyDown } = getDismissHandlers({
      isModal: true,
      shouldCloseOnEscape: false,
      managed: null,
    })
    onEscapeKeyDown(mockEvent())
    expect(preventDefault).toHaveBeenCalledOnce()
  })

  it('allows default when shouldCloseOnEscape is true (unmanaged)', () => {
    const { onEscapeKeyDown } = getDismissHandlers({
      isModal: true,
      shouldCloseOnEscape: true,
      managed: null,
    })
    onEscapeKeyDown(mockEvent())
    expect(preventDefault).not.toHaveBeenCalled()
  })
})

describe('onInteractOutside', () => {
  it('prevents default for a non-modal window', () => {
    const { onInteractOutside } = getDismissHandlers({
      isModal: false,
      shouldCloseOnEscape: true,
      managed: null,
    })
    onInteractOutside(mockEvent())
    expect(preventDefault).toHaveBeenCalledOnce()
  })

  it('allows default for a modal dialog clicked outside', () => {
    const { onInteractOutside } = getDismissHandlers({
      isModal: true,
      shouldCloseOnEscape: true,
      managed: null,
    })
    onInteractOutside(mockEvent())
    expect(preventDefault).not.toHaveBeenCalled()
  })

  it('prevents default when the click target is inside another modal window', () => {
    const inner = document.createElement('div')
    const outer = document.createElement('div')
    outer.className = 'mk-modal'
    outer.appendChild(inner)
    document.body.appendChild(outer)

    const { onInteractOutside } = getDismissHandlers({
      isModal: true,
      shouldCloseOnEscape: true,
      managed: null,
    })
    onInteractOutside(mockEvent(inner))
    expect(preventDefault).toHaveBeenCalledOnce()

    document.body.removeChild(outer)
  })
})
