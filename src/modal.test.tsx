import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { axe } from 'vitest-axe'

import { Modal, type ModalProps } from '.'

// Enough Tab presses to go round the dialog's focusable elements more than once.
const TAB_PRESSES = 6

/** A page with an opener button, some background content, and a controlled Modal. */
function Harness(props: Partial<ModalProps>) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <main>
        <button onClick={() => setIsOpen(true)}>Open</button>
      </main>
      <Modal isOpen={isOpen} onOpenChange={setIsOpen} title="Settings" {...props}>
        <button>Inside</button>
      </Modal>
    </>
  )
}

// The page is aria-hidden behind a modal dialog, hence `hidden: true`.
const getPage = () => screen.getByRole('main', { hidden: true })

// The backdrop is decorative and has no accessible role, so only a selector can find it.
const queryBackdrop = () => document.querySelector('.mk-backdrop')

const openIt = async () => {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Open' }))
  return user
}

describe('semantics', () => {
  it('renders a dialog named by its title, in a portal', async () => {
    const { container } = render(<Harness />)
    await openIt()
    const dialog = screen.getByRole('dialog', { name: 'Settings' })
    expect(container).not.toContainElement(dialog)
    expect(document.body).toContainElement(dialog)
  })

  it('wires aria-describedby only when a description is given', async () => {
    const { unmount } = render(<Harness description="Change your settings" />)
    await openIt()
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription('Change your settings')
    unmount()

    render(<Harness />)
    await openIt()
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-describedby')
  })

  it('sets aria-modal for modal dialogs and omits it for non-modal ones', async () => {
    const { unmount } = render(<Harness />)
    await openIt()
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    unmount()

    render(<Harness isModal={false} />)
    await openIt()
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-modal')
  })

  it('hides the page from assistive tech only when modal', async () => {
    const { unmount } = render(<Harness />)
    await openIt()
    // Radix hides the portal's siblings, so the attribute sits on an ancestor of the page.
    expect(getPage().closest('[aria-hidden="true"]')).not.toBeNull()
    unmount()

    render(<Harness isModal={false} />)
    await openIt()
    expect(getPage().closest('[aria-hidden="true"]')).toBeNull()
  })
})

describe('focus', () => {
  it('moves focus into the dialog and traps Tab when modal', async () => {
    render(<Harness />)
    const user = await openIt()
    const dialog = screen.getByRole('dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)
    // Sequential on purpose: each Tab depends on where the previous one landed.
    for (let i = 0; i < TAB_PRESSES; i++) {
      await user.tab()
      expect(dialog.contains(document.activeElement)).toBe(true)
    }
  })

  // Known limitation: Radix always sets `loop` on its focus scope, so even a non-modal
  // window wraps Tab at its edges. Escape and the close button remain the way out.
  it('non-modal: Tab still wraps inside the window (Radix loop), see ADR 0001', async () => {
    render(<Harness isModal={false} />)
    const user = await openIt()
    const dialog = screen.getByRole('dialog')
    // Sequential on purpose: each Tab depends on where the previous one landed.
    for (let i = 0; i < TAB_PRESSES; i++) {
      await user.tab()
      expect(dialog.contains(document.activeElement)).toBe(true)
    }
  })

  it.each([true, false])(
    'returns focus to the opener on Escape (isModal=%s)',
    async (isModal) => {
      render(<Harness isModal={isModal} />)
      const user = await openIt()
      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).toBeNull()
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus(),
      )
    },
  )

  it('leaves focus where the user moved it when a window closes', () => {
    const page = (isOpen: boolean) => (
      <>
        <input aria-label="Page field" />
        <Modal isOpen={isOpen} isModal={false} title="Window">
          Body
        </Modal>
      </>
    )
    const { rerender } = render(page(true))
    const field = screen.getByRole('textbox', { name: 'Page field' })
    field.focus()
    rerender(page(false))
    return waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(field).toHaveFocus()
    })
  })

  it('honours initialFocus', async () => {
    function WithInitial() {
      const ref = useRef<HTMLInputElement>(null)
      return (
        <Modal isDefaultOpen title="Rename" initialFocus={ref}>
          <button>First</button>
          <input ref={ref} aria-label="Name" />
        </Modal>
      )
    }
    render(<WithInitial />)
    expect(await screen.findByRole('textbox', { name: 'Name' })).toHaveFocus()
  })
})

describe('closing', () => {
  it('closes with the close button', async () => {
    render(<Harness />)
    const user = await openIt()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('ignores Escape when shouldCloseOnEscape is false', async () => {
    render(<Harness shouldCloseOnEscape={false} />)
    const user = await openIt()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes on outside click when modal, stays open when non-modal', async () => {
    const { unmount } = render(<Harness />)
    const user = await openIt()
    const backdrop = queryBackdrop()
    if (!backdrop) {
      throw new Error('backdrop not rendered')
    }
    await user.click(backdrop)
    expect(screen.queryByRole('dialog')).toBeNull()
    unmount()

    render(<Harness isModal={false} />)
    const user2 = await openIt()
    await user2.click(getPage())
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})

describe('scroll lock', () => {
  it('locks body scroll while a modal is open and releases it on close', async () => {
    render(<Harness />)
    const user = await openIt()
    expect(document.body).toHaveAttribute('data-scroll-locked')
    await user.keyboard('{Escape}')
    expect(document.body).not.toHaveAttribute('data-scroll-locked')
  })

  // Radix keeps the lock inside Dialog.Overlay, so it must render even with no backdrop.
  it('locks scroll for a modal without a backdrop', async () => {
    render(<Harness hasBackdrop={false} />)
    await openIt()
    expect(document.body).toHaveAttribute('data-scroll-locked')
  })

  it('does not lock scroll for non-modal windows', async () => {
    render(<Harness isModal={false} />)
    await openIt()
    expect(document.body).not.toHaveAttribute('data-scroll-locked')
  })
})

describe('backdrop', () => {
  it('defaults to following `isModal`', async () => {
    const { unmount } = render(<Harness />)
    await openIt()
    expect(queryBackdrop()).not.toBeNull()
    unmount()

    render(<Harness isModal={false} />)
    await openIt()
    expect(queryBackdrop()).toBeNull()
  })

  it('can be turned off for modal and on for non-modal', async () => {
    const { unmount } = render(<Harness hasBackdrop={false} />)
    await openIt()
    expect(queryBackdrop()).toBeNull()
    unmount()

    render(<Harness isModal={false} hasBackdrop />)
    await openIt()
    const el = queryBackdrop()
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveClass('mk-backdrop--passive')
  })
})

describe('accessibility (axe)', () => {
  it.each([true, false])('has no violations (isModal=%s)', async (isModal) => {
    render(<Harness isModal={isModal} description="Details" />)
    await openIt()
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations()
  })
})
