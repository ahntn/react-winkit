import type { Meta, StoryObj } from '@storybook/react-vite'
import axe from 'axe-core'
import { useState } from 'react'
import { expect, screen, userEvent, waitFor } from 'storybook/test'

import { Modal, type ModalProps } from '../src'

type DemoProps = Omit<ModalProps, 'isOpen' | 'onOpenChange' | 'children'>

function Demo(props: DemoProps) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open
      </button>
      <Modal {...props} isOpen={isOpen} onOpenChange={setIsOpen}>
        <p>Drag the header, or resize from any edge or corner.</p>
      </Modal>
    </>
  )
}

const meta = {
  title: 'Modal',
  component: Demo,
  args: { title: 'Settings' },
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

// Waits out the enter animation: mid-fade it scales the box and fails the contrast check.
const getDialog = async () => {
  const dialog = await screen.findByRole('dialog', { name: 'Settings' })
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe('1'))
  return dialog
}
const getLeft = (element: Element) => Math.round(element.getBoundingClientRect().left)

export const Basic: Story = {
  play: async (context) => {
    const { canvas } = context
    const opener = canvas.getByRole('button', { name: 'Open' })
    await userEvent.click(opener)
    const dialog = await getDialog()
    expect((await axe.run(dialog)).violations).toHaveLength(0)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(opener).toHaveFocus())
  },
}

export const KeyboardMoveAndResize: Story = {
  play: async (context) => {
    const { canvas } = context
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }))
    const dialog = await getDialog()
    expect((await axe.run(dialog)).violations).toHaveLength(0)
    screen.getByRole('button', { name: 'Move or resize' }).focus()

    const left = getLeft(dialog)
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(getLeft(dialog)).toBe(left + 10))

    const width = dialog.offsetWidth
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
    await waitFor(() => expect(dialog.offsetWidth).toBeGreaterThan(width))
    await expect(getLeft(dialog)).toBe(left + 10)
  },
}

export const FloatingWindow: Story = {
  args: { isModal: false },
  play: async (context) => {
    const { canvas } = context
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }))
    const dialog = await getDialog()
    expect((await axe.run(dialog)).violations).toHaveLength(0)
    await expect(dialog).not.toHaveAttribute('aria-modal')
    await expect(document.body).not.toHaveAttribute('data-scroll-locked')
  },
}
