import { create } from 'storybook/theming'

// One theme shared by the Storybook sidebar and the docs pages.
export const SHEET_THEME = create({
  base: 'light',
  brandTitle: 'react-winkit',
  fontBase: "Barlow, 'Helvetica Neue', sans-serif",
  fontCode: 'ui-monospace, Menlo, monospace',
  colorPrimary: '#14477a',
  colorSecondary: '#14477a',
  appBg: '#e3ebf1',
  appContentBg: '#eef3f6',
  appPreviewBg: '#ffffff',
  appBorderColor: '#7d96b0',
  appBorderRadius: 2,
  inputBorderRadius: 2,
  textColor: '#10263f',
  textMutedColor: '#43566e',
  barBg: '#eef3f6',
  barSelectedColor: '#14477a',
})
