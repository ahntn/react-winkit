import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'

import { Modal, type ModalProps } from '.'

// jsdom has no layout: the viewport and element sizes are faked on purpose.
const VIEWPORT = { width: 1000, height: 800 }
const SIZE = { width: 400, height: 300 }

beforeEach(() => {
  const root = document.documentElement
  Object.defineProperty(root, 'clientWidth', {
    configurable: true,
    value: VIEWPORT.width,
  })
  Object.defineProperty(root, 'clientHeight', {
    configurable: true,
    value: VIEWPORT.height,
  })
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(SIZE.width)
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(SIZE.height)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const renderModal = (props: Partial<ModalProps> = {}) => {
  const onGeometryChange = vi.fn()
  render(
    <Modal isDefaultOpen title="Settings" onGeometryChange={onGeometryChange} {...props}>
      Body
    </Modal>,
  )
  return onGeometryChange
}

const queryMover = () => screen.queryByRole('button', { name: 'Move or resize' })

const focusMover = async () => {
  const user = userEvent.setup()
  await user.tab({ shift: true })
  expect(queryMover()).toHaveFocus()
  return user
}

describe('keyboard', () => {
  it('still focuses the close button on open', () => {
    renderModal()
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
  })

  it('moves with arrows, reporting move then end', async () => {
    const onChange = renderModal()
    const user = await focusMover()
    await user.keyboard('{ArrowRight}')
    const rect = { x: 10, y: 0, ...SIZE }
    expect(onChange.mock.calls).toEqual([
      [rect, 'move'],
      [rect, 'end'],
    ])
  })

  it('accumulates repeated presses', async () => {
    const onChange = renderModal()
    const user = await focusMover()
    await user.keyboard('{ArrowUp>3/}')
    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: -30, ...SIZE }, 'end')
  })

  it('resizes with Shift+arrows, keeping the left edge in place', async () => {
    const onChange = renderModal()
    const user = await focusMover()
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
    const rect = { x: 5, y: 0, width: 410, height: 300 }
    expect(onChange.mock.calls).toEqual([
      [rect, 'resize'],
      [rect, 'end'],
    ])
  })

  it('ignores arrows with other modifiers', async () => {
    const onChange = renderModal()
    const user = await focusMover()
    await user.keyboard('{Control>}{ArrowRight}{/Control}')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('closes on Escape from the move button', async () => {
    renderModal()
    const user = await focusMover()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})

describe('small-screen sheet', () => {
  // jsdom has no matchMedia, so a fake one answers max-width queries for `width`.
  const setScreenWidth = (width: number) =>
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: width <= Number(/max-width: (-?\d+)px/.exec(query)?.[1] ?? NaN),
      addEventListener: () => {},
      removeEventListener: () => {},
    }))

  it('drops move and resize below the breakpoint', () => {
    setScreenWidth(375)
    renderModal()
    expect(screen.getByRole('dialog')).toHaveAttribute('data-sheet')
    expect(queryMover()).toBeNull()
    expect(document.querySelector('[data-direction]')).toBeNull()
  })

  it.each([
    ['at the breakpoint', 640, {}],
    ['when turned off', 375, { sheetBreakpoint: 0 }],
  ])('stays a window %s', (_name, width, props) => {
    setScreenWidth(width)
    renderModal(props)
    expect(screen.getByRole('dialog')).not.toHaveAttribute('data-sheet')
    expect(queryMover()).not.toBeNull()
  })

  it('has no axe violations', async () => {
    setScreenWidth(375)
    renderModal()
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations()
  })
})
