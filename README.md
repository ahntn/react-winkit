# modal-kit

> **This is a portfolio project.** It is not used in production and has no users.
> Any number in this README is measured in this repository.

An accessible React modal that can be dragged and resized, plus a modal manager.

Not yet published to npm.

## Install

```bash
pnpm add modal-kit
```

React and React DOM are peer dependencies (`>=18`). The test suite runs on React 19 only.

## One modal

```tsx
import { useState } from 'react'
import { Modal } from 'modal-kit'
import 'modal-kit/styles.css'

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

## Many modals

Wrap the app in `ModalProvider`. A component you open renders its own `<Modal>` and
receives `close(value)` and `dismiss()` alongside your props.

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
      console.log('confirmed', result.value)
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

`open` also takes `{ opener }`, the element to return focus to. `dismissAll()` closes
everything.

## `Modal` props

| Prop                          | Default      | Meaning                                                  |
| ----------------------------- | ------------ | -------------------------------------------------------- |
| `title`, `children`           | required     | Heading (also the accessible name) and body              |
| `description`                 |              | Accessible description                                   |
| `isOpen`, `isDefaultOpen`     | closed       | Controlled or uncontrolled open state                    |
| `onOpenChange`                |              | Called with the next open state                          |
| `isModal`                     | `true`       | `false`: a floating window, no focus trap or scroll lock |
| `hasBackdrop`                 | `isModal`    | Dim the page                                             |
| `shouldCloseOnEscape`         | `true`       |                                                          |
| `canMaximize`                 | `false`      | Maximize and restore button; header double-click too     |
| `initialFocus`                | close button | Ref to focus on open                                     |
| `position`, `defaultPosition` | centred      | Offset from the centred placement                        |
| `size`, `defaultSize`         | automatic    | `size={null}` means automatic                            |
| `minSize`, `maxSize`          | 240 x 160    | Limits for resizing by the user                          |
| `onGeometryChange`            |              | `(rect, 'move' \| 'resize' \| 'end')`                    |
| `sheetBreakpoint`             | `640`        | Narrower screens get a full-screen sheet; `0` disables   |

## Behaviour

- Drag by the header; resize from any edge or corner. Dragging stops at the screen edge.
- Several windows: open them with `isModal={false}`. Clicking one brings it to the front and
  closes nothing. The manager offsets each new one from the others.
- A modal dialog (the default) still blocks the page and closes on a backdrop click.
- Keyboard: focus "Move or resize", then arrows move and Shift+arrows resize.
- Motion respects `prefers-reduced-motion`.
- Theme with the `--mk-*` CSS variables in `styles.css`.

Focus trap, scroll lock and parts of the dialog semantics come from
[Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog). Drag, resize
and the manager are written here.

## Known limitations

- Tab stays inside a window even when it is not modal.
- Screen readers are not told the new position or size after an arrow key.
- Touch is not tested on a physical device.
- No localStorage: save geometry yourself through `onGeometryChange`.

Design decisions are in [`docs/adr/`](docs/adr).

## Development

```bash
pnpm install
```

Story tests run in a real browser, so install it once:

```bash
pnpm exec playwright install chromium
```

```bash
pnpm storybook
```

```bash
pnpm verify
```
