import type { Preview } from '@storybook/react-vite'

import '../src/styles.css'

export default {
  tags: ['autodocs'],
  parameters: {
    // Accessibility violations fail the story test instead of only being listed.
    a11y: { test: 'error' },
    docs: { story: { inline: false, height: '420px' } },
  },
} satisfies Preview
