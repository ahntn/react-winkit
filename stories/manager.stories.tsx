import type { Meta, StoryObj } from '@storybook/react-vite'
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
    await screen.findByRole('dialog', { name: 'Step 2' })

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(queryStep(2)).toBeNull())
    await expect(queryStep(1)).not.toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(canvas.getByText('Last result: closed')).toBeVisible())
  },
}
