import type { Meta, StoryObj } from '@storybook/react-vite'
import axe from 'axe-core'
import { useState } from 'react'
import { expect, screen, userEvent, waitFor } from 'storybook/test'

import { Modal, ModalProvider, useModals, type ModalControls } from '../src'

function Confirm(props: { step: number } & ModalControls<number>) {
  const { step, close } = props
  const { open } = useModals()
  return (
    <Modal title={`Step ${step}`}>
      <button type="button" onClick={() => void open(Confirm, { step: step + 1 })}>
        Open another
      </button>{' '}
      <button type="button" onClick={() => close(step)}>
        Done
      </button>
    </Modal>
  )
}

function Launcher() {
  const { open } = useModals()
  const [outcome, setOutcome] = useState('none')
  const onClick = async () => {
    const result = await open(Confirm, { step: 1 })
    setOutcome(result.status)
  }
  return (
    <>
      <button type="button" onClick={() => void onClick()}>
        Start
      </button>
      <p>Last result: {outcome}</p>
    </>
  )
}

function Note(props: { number: number } & ModalControls<void>) {
  const { number } = props
  return (
    <Modal title={`Window ${number}`} isModal={false} hasBackdrop={false} canMaximize>
      <p>Click to focus. Drag, resize or maximize.</p>
    </Modal>
  )
}

function Desktop() {
  const { open } = useModals()
  const [count, setCount] = useState(0)
  const onClick = () => {
    setCount(count + 1)
    void open(Note, { number: count + 1 })
  }
  return (
    <button type="button" onClick={onClick}>
      New window
    </button>
  )
}

function Demo() {
  return (
    <ModalProvider>
      <Launcher />
    </ModalProvider>
  )
}

const meta = { title: 'Modal manager', component: Demo } satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

const queryStep = (step: number) =>
  screen.queryByRole('dialog', { name: `Step ${step}`, hidden: true })

export const Stacked: Story = {
  play: async (context) => {
    const { canvas } = context
    await userEvent.click(canvas.getByRole('button', { name: 'Start' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Open another' }))
    const step2 = await screen.findByRole('dialog', { name: 'Step 2' })
    await waitFor(() => expect(getComputedStyle(step2).opacity).toBe('1'))
    expect((await axe.run(step2)).violations).toHaveLength(0)

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(queryStep(2)).toBeNull())
    const step1 = queryStep(1)
    await expect(step1).not.toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(canvas.getByText('Last result: closed')).toBeVisible())
  },
}

export const Windows: Story = {
  render: () => (
    <ModalProvider>
      <Desktop />
    </ModalProvider>
  ),
  play: async (context) => {
    const { canvas } = context
    const opener = canvas.getByRole('button', { name: 'New window' })
    await userEvent.click(opener)
    await userEvent.click(opener)
    const first = await screen.findByRole('dialog', { name: 'Window 1' })
    const second = await screen.findByRole('dialog', { name: 'Window 2' })
    await waitFor(() => expect(getComputedStyle(second).opacity).toBe('1'))
    expect((await axe.run(second)).violations).toHaveLength(0)
    await expect(second.getBoundingClientRect().left).toBeGreaterThan(
      first.getBoundingClientRect().left,
    )
    await userEvent.click(screen.getByRole('heading', { name: 'Window 1' }))
    await expect(second).toBeVisible()
  },
}
