# react-winkit

[![npm version](https://img.shields.io/npm/v/react-winkit)](https://www.npmjs.com/package/react-winkit)
[![npm downloads](https://img.shields.io/npm/dw/react-winkit)](https://www.npmjs.com/package/react-winkit)
[![types](https://img.shields.io/npm/types/react-winkit)](https://www.npmjs.com/package/react-winkit)
[![bundle size](https://img.shields.io/bundlephobia/minzip/react-winkit)](https://bundlephobia.com/package/react-winkit)
[![CI](https://img.shields.io/github/actions/workflow/status/ahntn/react-winkit/ci.yml?branch=main&label=CI)](https://github.com/ahntn/react-winkit/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/react-winkit)](https://github.com/ahntn/react-winkit/blob/main/LICENSE)

<p align="center">
  <img src="https://raw.githubusercontent.com/ahntn/react-winkit/main/docs/media/hero.gif" alt="Two floating windows in the Storybook demo: one is dragged by its title bar, the other is brought to front, resized from its corner and moved with the arrow keys. Then a confirm dialog opened with await open() is dismissed and closed, and the page shows the result." width="760">
</p>

An accessible React modal that can be dragged and resized, plus a modal manager for opening modals imperatively and awaiting their result.

Unlike a plain `<dialog>`, react-winkit lets users reposition and resize the window without any extra wiring. The modal manager opens components imperatively and returns a typed promise result, so you can `await open(Confirm, props)` and act on what the user chose. Multiple modals stack automatically, with Escape routed to the topmost one.

- Drag by the header, resize from any edge or corner
- Keyboard move and resize via arrow keys
- Modal dialog (focus trap + scroll lock) or floating window
- Stacking: multiple modals with correct z-order and Escape routing
- Responsive: collapses to a full-screen sheet on narrow viewports
- Respects `prefers-reduced-motion`
- Themeable via CSS variables

## Table of contents

- [Live demo](#live-demo)
- [Install](#install)
- [Usage](#usage)
  - [Single modal](#single-modal)
  - [Modal manager](#modal-manager)
  - [Floating window](#floating-window)
- [API](#api)
  - [Modal props](#modal-props)
  - [Modal manager](#modal-manager-1)
- [Theming](#theming)
- [Accessibility](#accessibility)
- [Tests](#tests)
- [Contributing](#contributing)
- [Known limitations](#known-limitations)
- [Roadmap](https://github.com/ahntn/react-winkit/blob/main/ROADMAP.md)
- [Support](#support)

## Live demo

Browse interactive examples in Storybook: **[ahntn.github.io/react-winkit](https://ahntn.github.io/react-winkit/)**

## Install

react-winkit is at 0.x: the API may change before 1.0 (see the [roadmap](https://github.com/ahntn/react-winkit/blob/main/ROADMAP.md)).

It has five peer packages, kept separate so you control their versions and avoid duplicate copies in your bundle:

| Package                  | Why                                                                 |
| ------------------------ | ------------------------------------------------------------------- |
| `react`, `react-dom`     | Host framework                                                      |
| `motion`                 | Enter/exit animations and drag                                      |
| `xstate`                 | Drag/resize state machine                                           |
| `@radix-ui/react-dialog` | Accessible dialog primitive (focus trap, `aria-modal`, scroll lock) |

```bash
npm install react-winkit react react-dom motion@^11 xstate@^5 @radix-ui/react-dialog@^1.3
```

react-winkit itself is 9.3 kB gzipped (ESM build) plus 1.3 kB of CSS, not counting the peer packages. CI measures this on every run with `pnpm size`.

Import the stylesheet once in your app:

```ts
import 'react-winkit/styles.css'
```

> **Next.js App Router**: react-winkit uses hooks and browser APIs. Add `"use client"` to any component that imports `Modal` or `useModals`.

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

Wrap the app in `ModalProvider`. Open a modal imperatively and await its typed result.

```tsx
import { Modal, ModalProvider, useModals, type ModalControls } from 'react-winkit'

function Confirm(props: { name: string } & ModalControls<boolean>) {
  const { name, close, dismiss } = props
  return (
    <Modal title={`Delete ${name}?`}>
      <button onClick={() => close(true)}>Delete</button>
      <button onClick={() => dismiss()}>Cancel</button>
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
    // result.status === 'dismissed' when closed via Escape or the close button
  }
  return <button onClick={onClick}>Delete</button>
}

export const App = () => (
  <ModalProvider>
    <DeleteButton />
  </ModalProvider>
)
```

`open` accepts an optional third argument `{ opener }` — an `HTMLElement` that regains focus when the modal closes. `dismissAll()` closes every open modal.

### Floating window

Set `isModal={false}` for a non-blocking window: no focus trap, no scroll lock, no `aria-modal`.

```tsx
<Modal title="Inspector" isModal={false} hasBackdrop={false} canMaximize>
  <p>Drag, resize, or maximize.</p>
</Modal>
```

## API

### Modal props

| Prop                          | Default      | Description                                                                    |
| ----------------------------- | ------------ | ------------------------------------------------------------------------------ |
| `title`, `children`           | required     | Heading (accessible name) and body content                                     |
| `description`                 |              | Accessible description (`aria-describedby`)                                    |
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

### Modal manager

**`ModalProvider`** — wrap your app (or subtree) once. No props.

**`useModals()`** — returns `{ open, dismissAll }`. Throws if called outside `ModalProvider`.

| Method       | Signature                                                     | Description                            |
| ------------ | ------------------------------------------------------------- | -------------------------------------- |
| `open`       | `(component, props, options?) => Promise<ModalResult<Value>>` | Mount a component and await its result |
| `dismissAll` | `() => void`                                                  | Close every open modal                 |

`open` options: `{ opener?: HTMLElement \| null }`.

**`ModalControls<Value>`** — injected into every component opened via `open`:

| Property  | Signature                | Description                                                             |
| --------- | ------------------------ | ----------------------------------------------------------------------- |
| `close`   | `(value: Value) => void` | Finish with a value; resolves `open` with `{ status: 'closed', value }` |
| `dismiss` | `() => void`             | Finish without a value; resolves `open` with `{ status: 'dismissed' }`  |

**`ModalResult<Value>`**:

```ts
{ status: 'closed'; value: Value } | { status: 'dismissed' }
```

## Theming

Override `--rw-*` CSS variables after importing `react-winkit/styles.css`:

```css
:root {
  --rw-surface: #fff;
  --rw-radius: 8px;
}
```

| Variable          | Default                           | Description                  |
| ----------------- | --------------------------------- | ---------------------------- |
| `--rw-surface`    | `#ffffff`                         | Modal background             |
| `--rw-text`       | `#10263f`                         | Primary text colour          |
| `--rw-text-muted` | `#43566e`                         | Secondary text (description) |
| `--rw-border`     | `#7d96b0`                         | Border and header separator  |
| `--rw-focus`      | `#1d5fd0`                         | Focus ring colour            |
| `--rw-backdrop`   | `rgb(16 38 63 / 0.45)`            | Backdrop overlay             |
| `--rw-radius`     | `2px`                             | Border radius                |
| `--rw-shadow`     | `0 8px 24px rgb(16 38 63 / 0.18)` | Drop shadow                  |
| `--rw-z`          | `1000`                            | Base `z-index`               |

All variables and their usage are in [`src/styles.css`](https://github.com/ahntn/react-winkit/blob/main/src/styles.css).

## Accessibility

Verified in jsdom unit tests and in a real Chromium browser via Storybook's Vitest plugin:

- Focus trapped inside modal dialogs; Tab cycles through focusable elements
- Focus returns to the opener element on close
- `aria-modal="true"` and `aria-hidden` on the page behind for modal dialogs
- Keyboard move (Arrow keys) and resize (Shift + Arrow keys) from the header
- Scroll lock applied for modal dialogs (including those without a backdrop)
- `prefers-reduced-motion`: enter/exit animations are skipped
- axe accessibility checks pass for all stories (run in Chromium via story `play` functions)

## Tests

Unit tests (Vitest + jsdom) and browser-based accessibility tests (Storybook's Vitest plugin in Chromium). See [docs/TESTING.md](https://github.com/ahntn/react-winkit/blob/main/docs/TESTING.md) for coverage numbers and a full breakdown of what each area covers.

## Contributing

See [CONTRIBUTING.md](https://github.com/ahntn/react-winkit/blob/main/CONTRIBUTING.md).

Tried the README example in a fresh app? [Tell us how it went](https://github.com/ahntn/react-winkit/issues/new?template=feedback.yml), especially where you got stuck.

Changes are tracked in [CHANGELOG.md](https://github.com/ahntn/react-winkit/blob/main/CHANGELOG.md).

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
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ahntn/react-winkit/main/docs/sponsors/gambasoft-horizontal-light.svg">
    <img src="https://raw.githubusercontent.com/ahntn/react-winkit/main/docs/sponsors/gambasoft-horizontal-dark.svg" alt="Gambasoft" width="140">
  </picture>
</a>

Your logo could be here. [Become a sponsor](https://github.com/sponsors/ahntn).

## License

MIT
