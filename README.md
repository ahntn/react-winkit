# modal-kit

[![npm version](https://img.shields.io/npm/v/modal-kit)](https://www.npmjs.com/package/modal-kit)
[![license](https://img.shields.io/npm/l/modal-kit)](LICENSE)

An accessible React modal that can be dragged and resized, plus a modal manager for opening modals imperatively and awaiting their result.

- Drag by the header, resize from any edge or corner
- Keyboard move and resize via arrow keys
- Controlled and uncontrolled open state
- Modal dialog (focus trap + scroll lock) or floating window
- Responsive: collapses to a full-screen sheet on narrow viewports
- Respects `prefers-reduced-motion`
- Themeable via CSS variables

## Install

```bash
npm install modal-kit
# or
pnpm add modal-kit
# or
yarn add modal-kit
```

Install peer dependencies if you don't have them:

```bash
npm install react react-dom motion xstate @radix-ui/react-dialog
```

Import the stylesheet once in your app:

```ts
import 'modal-kit/styles.css'
```

## Usage

### Single modal

```tsx
import { useState } from 'react'
import { Modal } from 'modal-kit'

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
import { Modal, ModalProvider, useModals, type ModalControls } from 'modal-kit'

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

| Prop                          | Default      | Description                                              |
| ----------------------------- | ------------ | -------------------------------------------------------- |
| `title`, `children`           | required     | Heading (accessible name) and body content               |
| `description`                 |              | Accessible description                                   |
| `isOpen`, `isDefaultOpen`     | closed       | Controlled or uncontrolled open state                    |
| `onOpenChange`                |              | Called with the next open state                          |
| `isModal`                     | `true`       | `false`: floating window, no focus trap or scroll lock   |
| `hasBackdrop`                 | `isModal`    | Dim the page behind the modal                            |
| `shouldCloseOnEscape`         | `true`       |                                                          |
| `canMaximize`                 | `false`      | Show a maximize button; double-clicking the header also maximizes |
| `initialFocus`                | close button | Ref to focus when the modal opens                        |
| `position`, `defaultPosition` | centred      | Offset from the default centred placement                |
| `size`, `defaultSize`         | automatic    | `size={null}` resets to automatic                        |
| `minSize`, `maxSize`          | 240 × 160    | Drag-resize limits in pixels                             |
| `onGeometryChange`            |              | `(rect: Rect, phase: 'move' \| 'resize' \| 'end') => void` |
| `sheetBreakpoint`             | `640`        | Viewport width below which the modal becomes a full-screen sheet; `0` disables |

## Theming

Override `--mk-*` CSS variables after importing `modal-kit/styles.css`:

```css
:root {
  --mk-background: #fff;
  --mk-border-radius: 8px;
}
```

All available variables are listed in [`src/styles.css`](src/styles.css).

## Known limitations

- Tab cycles within a floating window (`isModal={false}`) even without a focus trap.
- Screen readers are not announced the new position or size after arrow-key moves.
- Touch drag and resize are not tested on a physical device.
- Geometry is not persisted — save it yourself via `onGeometryChange`.

## License

MIT
