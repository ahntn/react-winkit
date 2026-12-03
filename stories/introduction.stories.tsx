import type { Meta, StoryObj } from '@storybook/react-vite'

import { MeasuredWindow } from './measured-window'

// Shown on the Introduction page only, so it is hidden from the sidebar.
const meta = {
  title: 'Introduction example',
  component: MeasuredWindow,
  tags: ['!dev', '!autodocs'],
} satisfies Meta<typeof MeasuredWindow>

export default meta
type Story = StoryObj<typeof meta>

export const Measured: Story = {}
