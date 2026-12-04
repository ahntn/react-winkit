# react-winkit

[![npm version](https://img.shields.io/npm/v/react-winkit)](https://www.npmjs.com/package/react-winkit)
[![license](https://img.shields.io/npm/l/react-winkit)](LICENSE)
[![Sponsor](https://img.shields.io/github/sponsors/ahntn)](https://github.com/sponsors/ahntn)

An accessible React modal that can be dragged and resized, plus a modal manager for opening modals imperatively and awaiting their result.

- Drag by the header, resize from any edge or corner
- Keyboard move and resize via arrow keys
- Controlled and uncontrolled open state
- Modal dialog (focus trap + scroll lock) or floating window
- Responsive: collapses to a full-screen sheet on narrow viewports
- Respects `prefers-reduced-motion`
- Themeable via CSS variables

## Table of contents

- [Live demo](#live-demo)
- [Install](#install)
- [Usage](#usage)
  - [Single modal](#single-modal)
  - [Modal manager](#modal-manager)
- [Props](#props)
- [Theming](#theming)
- [Tests](#tests)
- [Known limitations](#known-limitations)
- [Support](#support)

## Live demo

Browse interactive examples in Storybook: **[ahntn.github.io/react-winkit](https://ahntn.github.io/react-winkit/)**

## Install

```bash
npm install react-winkit
# or
pnpm add react-winkit
# or
yarn add react-winkit
```

Install peer dependencies if you don't have them:

```bash
npm install react react-dom motion xstate @radix-ui/react-dialog
```

Import the stylesheet once in your app:

```ts
import 'react-winkit/styles.css'
```

## Usage

### Single modal

```tsx
import { useState } from 'react'
import { Modal } from 'react-winkit'

export function Settings() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button onClick={() => setIsOpen(true)}>Settings</button>
      <Modal isOpen={isOpen} onOpenChange={setIsOpen} title="Settings">
        <p>Content</p>
      </Modal>
    </>
  )
}
```

### Modal manager

Wrap the app in `ModalProvider`. Open a modal imperatively and await its return value.

```tsx
import { Modal, ModalProvider, useModals, type ModalControls } from 'react-winkit'

function Confirm(props: { name: string } & ModalControls<boolean>) {
  const { name, close } = props
  return (
    <Modal title={`Delete ${name}?`}>
      <button onClick={() => close(true)}>Delete</button>
    </Modal>
  )
}

function DeleteButton() {
  const { open } = useModals()
  const onClick = async () => {
    const result = await open(Confirm, { name: 'draft' })
    if (result.status === 'closed') {
      console.log('confirmed:', result.value) // true
    }
  }
  return <button onClick={onClick}>Delete</button>
}

export const App = () => (
  <ModalProvider>
    <DeleteButton />
  </ModalProvider>
)
```

`open` accepts `{ opener }` — a ref to the element that should regain focus when the modal closes. `dismissAll()` closes every open modal.

## Props

| Prop                          | Default      | Description                                                                    |
| ----------------------------- | ------------ | ------------------------------------------------------------------------------ |
| `title`, `children`           | required     | Heading (accessible name) and body content                                     |
| `description`                 |              | Accessible description                                                         |
| `isOpen`, `isDefaultOpen`     | closed       | Controlled or uncontrolled open state                                          |
| `onOpenChange`                |              | Called with the next open state                                                |
| `isModal`                     | `true`       | `false`: floating window, no focus trap or scroll lock                         |
| `hasBackdrop`                 | `isModal`    | Dim the page behind the modal                                                  |
| `shouldCloseOnEscape`         | `true`       |                                                                                |
| `canMaximize`                 | `false`      | Show a maximize button; double-clicking the header also maximizes              |
| `initialFocus`                | close button | Ref to focus when the modal opens                                              |
| `position`, `defaultPosition` | centred      | Offset from the default centred placement                                      |
| `size`, `defaultSize`         | automatic    | `size={null}` resets to automatic                                              |
| `minSize`, `maxSize`          | 240 × 160    | Drag-resize limits in pixels                                                   |
| `onGeometryChange`            |              | `(rect: Rect, phase: 'move' \| 'resize' \| 'end') => void`                     |
| `sheetBreakpoint`             | `640`        | Viewport width below which the modal becomes a full-screen sheet; `0` disables |

## Theming

Override `--rw-*` CSS variables after importing `react-winkit/styles.css`:

```css
:root {
  --rw-background: #fff;
  --rw-border-radius: 8px;
}
```

All available variables are listed in [`src/styles.css`](src/styles.css).

## Tests

111 unit tests run with [Vitest](https://vitest.dev/) in jsdom, plus accessibility checks in a real Chromium browser via Storybook's Vitest plugin.

| Metric     | Coverage          |
| ---------- | ----------------- |
| Statements | 97.9% (475 / 485) |
| Branches   | 93.9% (231 / 246) |
| Functions  | 98.5% (134 / 136) |
| Lines      | 98.0% (450 / 459) |

| Area                | What is covered                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Geometry            | `clampPosition`, `resizeRect`, `fitSize`, coordinate conversions, all 8 resize directions                                                             |
| Cascade             | Modal vs floating, explicit position, slot offset                                                                                                     |
| Layer style         | `zIndex` calc string, undefined layer                                                                                                                 |
| Dismiss handlers    | Escape with/without manager, `shouldCloseOnEscape`, outside click, stacked-window click                                                               |
| Stack order         | `raise` edge cases: id not found, modal id, barrier, already-front                                                                                    |
| Motion presets      | Default, backdrop (no scale), reduced-motion                                                                                                          |
| Modal (integration) | Semantics, focus trap, Tab cycling, focus return, `initialFocus`, close button, Escape, backdrop click, scroll lock, `aria-modal`, `aria-hidden`, axe |
| Keyboard geometry   | Arrow move, Shift+arrow resize, accumulation, modifier guard, sheet breakpoint                                                                        |
| Pointer geometry    | Drag, resize, `pointercancel`, viewport clamp, re-clamp on resize, controlled/uncontrolled                                                            |
| Maximize            | Button, double-click, restore, geometry preserved                                                                                                     |
| Manager             | Three stacked modals, window z-order, `bringToFront`, `dismissAll`, unmount settlement, focus return, Escape routing                                  |
| Store               | Lifecycle (open → closing → exited), outcome immutability, `destroy`, slot reuse                                                                      |

## Known limitations

- Tab cycles within a floating window (`isModal={false}`) even without a focus trap.
- Screen readers are not announced the new position or size after arrow-key moves.
- Touch drag and resize are not tested on a physical device.
- Geometry is not persisted — save it yourself via `onGeometryChange`.

## Support

react-winkit is free and MIT-licensed. If it saves you time or you ship it in a product, please consider [sponsoring on GitHub](https://github.com/sponsors/ahntn).

Sponsorship funds:

- Real-device testing for touch drag and resize
- Screen reader announcements after keyboard moves
- Geometry persistence and new features
- Ongoing maintenance and dependency upgrades

### Sponsors

<a href="https://gambasoft.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/sponsors/gambasoft-horizontal-light.svg">
    <img src="docs/sponsors/gambasoft-horizontal-dark.svg" alt="Gambasoft" width="140">
  </picture>
</a>

Your logo could be here. [Become a sponsor](https://github.com/sponsors/ahntn).

## License

MIT
