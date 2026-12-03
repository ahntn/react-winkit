import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'

import { Modal, type ModalProps, type Position } from '.'

// jsdom has no layout engine, so the following are faked on purpose:
// - the viewport (documentElement.clientWidth / clientHeight) is VIEWPORT;
// - offsetWidth/offsetHeight return the inline width/height, else AUTO_SIZE. The code
//   never reads left/top;
// - setPointerCapture does not exist in jsdom and is stubbed.
// These tests check the wiring. Real layout has to be checked in a browser.
const VIEWPORT = { width: 1000, height: 800 }
const AUTO_SIZE = { width: 400, height: 300 }

const setViewport = (width: number, height: number) => {
  const root = document.documentElement
  Object.defineProperty(root, 'clientWidth', { configurable: true, value: width })
  Object.defineProperty(root, 'clientHeight', { configurable: true, value: height })
}

beforeEach(() => {
  setViewport(VIEWPORT.width, VIEWPORT.height)
  Element.prototype.setPointerCapture = vi.fn()
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return parseFloat(this.style.width) || AUTO_SIZE.width
  })
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return parseFloat(this.style.height) || AUTO_SIZE.height
  })
})

afterEach(() => vi.restoreAllMocks())

const renderModal = (props: Partial<ModalProps> = {}) => {
  const onGeometryChange = vi.fn()
  render(
    <Modal isDefaultOpen title="Settings" onGeometryChange={onGeometryChange} {...props}>
      Body
    </Modal>,
  )
  return onGeometryChange
}

const getTitle = () => screen.getByRole('heading', { name: 'Settings' })

// Resize handles are aria-hidden pointer targets, so only a selector can find them.
const getHandle = (direction: string) => {
  const handle = document.querySelector(`[data-direction="${direction}"]`)
  if (!handle) {
    throw new Error(`no ${direction} handle`)
  }
  return handle
}

const drag = async (target: Element, x: number, y: number) => {
  await userEvent.setup().pointer([
    { keys: '[MouseLeft>]', target, coords: { clientX: 0, clientY: 0 } },
    { target, coords: { clientX: x, clientY: y } },
    { keys: '[/MouseLeft]', target },
  ])
}

// motion writes styles on the next animation frame, hence waitFor.
const expectStyle = (style: Record<string, string>) =>
  waitFor(() => {
    const element = screen.getByRole('dialog')
    for (const [property, value] of Object.entries(style)) {
      expect(element.style.getPropertyValue(property)).toBe(value)
    }
  })

// motion leaves a zero axis out of the transform.
const translate = (x: number, y: number) => ({
  transform:
    [x && `translateX(${x}px)`, y && `translateY(${y}px)`].filter(Boolean).join(' ') ||
    'none',
})

describe('drag', () => {
  it('moves by the header and reports move, then end', async () => {
    const onChange = renderModal()
    await drag(getTitle(), 50, 20)
    await expectStyle(translate(50, 20))
    const rect = { x: 50, y: 20, ...AUTO_SIZE }
    expect(onChange.mock.calls).toEqual([
      [rect, 'move'],
      [rect, 'end'],
    ])
  })

  it('leaves width and height auto', async () => {
    renderModal()
    await drag(getTitle(), 50, 20)
    await expectStyle({ ...translate(50, 20), width: 'auto', height: 'auto' })
  })

  it('does not start from the close button', async () => {
    const onChange = renderModal()
    const close = screen.getByRole('button', { name: 'Close' })
    await userEvent.setup().pointer([
      { keys: '[MouseLeft>]', target: close, coords: { clientX: 0, clientY: 0 } },
      { target: close, coords: { clientX: 80, clientY: 80 } },
    ])
    expect(onChange).not.toHaveBeenCalled()
  })

  it('reports nothing for a press without movement', async () => {
    const onChange = renderModal()
    await userEvent.setup().click(getTitle())
    expect(onChange).not.toHaveBeenCalled()
  })

  it('stops at the viewport edge while dragging', async () => {
    const onChange = renderModal()
    await drag(getTitle(), 5000, 5000)
    expect(onChange).toHaveBeenLastCalledWith({ x: 300, y: 250, ...AUTO_SIZE }, 'end')
    // No overshoot: what is drawn is what is reported.
    await expectStyle(translate(300, 250))
  })

  it('ends on pointercancel and ignores later moves', () => {
    const onChange = renderModal()
    const pointer = { pointerId: 1, isPrimary: true, button: 0 }
    // userEvent cannot produce pointercancel, so fireEvent is used here.
    fireEvent.pointerDown(getTitle(), { ...pointer, clientX: 0, clientY: 0 })
    fireEvent.pointerMove(getTitle(), { ...pointer, clientX: 10, clientY: 0 })
    fireEvent.pointerCancel(getTitle(), pointer)
    fireEvent.pointerMove(getTitle(), { ...pointer, clientX: 90, clientY: 0 })
    expect(onChange.mock.calls.map((call) => call[1])).toEqual(['move', 'end'])
  })
})

describe('resize', () => {
  it('sets an explicit size and translates to pin the opposite edge', async () => {
    const onChange = renderModal()
    await drag(getHandle('se'), 100, 60)
    await expectStyle({ ...translate(50, 30), width: '500px', height: '360px' })
    const rect = { x: 50, y: 30, width: 500, height: 360 }
    expect(onChange.mock.calls).toEqual([
      [rect, 'resize'],
      [rect, 'end'],
    ])
  })

  it('respects minSize and maxSize', async () => {
    const onChange = renderModal({
      minSize: { width: 300, height: 200 },
      maxSize: { width: 450, height: 350 },
    })
    await drag(getHandle('se'), 900, 900)
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ width: 450, height: 350 })
    await drag(getHandle('se'), -900, -900)
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ width: 300, height: 200 })
  })
})

describe('maximize', () => {
  it('is not offered unless asked for', () => {
    renderModal()
    expect(screen.queryByRole('button', { name: 'Maximize' })).toBeNull()
  })

  it('fills the screen, then restores the previous geometry', async () => {
    const user = userEvent.setup()
    const onChange = renderModal({
      canMaximize: true,
      defaultPosition: { x: 10, y: 15 },
      defaultSize: { width: 320, height: 240 },
    })
    await user.click(screen.getByRole('button', { name: 'Maximize' }))
    expect(screen.getByRole('dialog')).toHaveAttribute('data-maximized')
    expect(screen.queryByRole('button', { name: 'Move or resize' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Restore size' }))
    expect(screen.getByRole('dialog')).not.toHaveAttribute('data-maximized')
    await expectStyle({ ...translate(10, 15), width: '320px', height: '240px' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('toggles on a double-click of the title bar', async () => {
    renderModal({ canMaximize: true })
    await userEvent.setup().dblClick(getTitle())
    expect(screen.getByRole('dialog')).toHaveAttribute('data-maximized')
  })
})

describe('controlled and uncontrolled', () => {
  it('starts from defaultPosition and defaultSize', async () => {
    renderModal({
      defaultPosition: { x: 10, y: 15 },
      defaultSize: { width: 320, height: 240 },
    })
    await expectStyle({ ...translate(10, 15), width: '320px', height: '240px' })
  })

  it('does not move a controlled window the parent leaves unchanged', async () => {
    const onChange = renderModal({ position: { x: 10, y: 10 } })
    await drag(getTitle(), 50, 20)
    expect(onChange).toHaveBeenLastCalledWith({ x: 60, y: 30, ...AUTO_SIZE }, 'end')
    await expectStyle(translate(10, 10))
  })

  it('follows a controlled parent that accepts changes', async () => {
    function Controlled() {
      const [position, setPosition] = useState<Position>({ x: 0, y: 0 })
      return (
        <Modal
          isDefaultOpen
          title="Settings"
          position={position}
          onGeometryChange={(rect) => setPosition({ x: rect.x, y: rect.y })}
        >
          Body
        </Modal>
      )
    }
    render(<Controlled />)
    await drag(getTitle(), 50, 20)
    await expectStyle(translate(50, 20))
  })

  it('keeps a controlled size until the parent changes it', async () => {
    renderModal({ size: { width: 400, height: 300 } })
    await drag(getHandle('e'), 100, 0)
    await expectStyle({ width: '400px', height: '300px' })
  })
})

describe('viewport', () => {
  it('clamps an off-screen stored position on open', async () => {
    renderModal({ defaultPosition: { x: 5000, y: -5000 } })
    await expectStyle(translate(300, -250))
  })

  it('re-clamps when the window is resized and reports end', async () => {
    const onChange = renderModal({ defaultPosition: { x: 300, y: 0 } })
    setViewport(600, 800)
    fireEvent(window, new Event('resize'))
    await expectStyle(translate(100, 0))
    expect(onChange).toHaveBeenCalledWith({ x: 100, y: 0, ...AUTO_SIZE }, 'end')
  })
})
