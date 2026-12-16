# Comparison with existing libraries

Checked on 2026-12-16. This page tests one claim: that no single React library combines
dialog accessibility (focus trap, hidden background, scroll lock) with window behaviour
(drag, resize, keyboard move, stacking) and promise results. If a library already does all
of that, this page should say so.

Every cell comes from the published package at the version listed, read from its source
or README in the npm tarball, or from the library's own docs. Nothing here was measured
in a browser. Corrections are welcome as issues.

## Libraries

| Library                                                                          | Version checked | Licence                                  | Last release |
| -------------------------------------------------------------------------------- | --------------- | ---------------------------------------- | ------------ |
| react-winkit                                                                     | 0.2.2           | MIT                                      | 2026-12-05   |
| [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog)       | 1.3.5           | MIT                                      | 2026-12-16   |
| [MUI Dialog](https://mui.com/material-ui/react-dialog/) (`@mui/material`)        | 9.6.0           | MIT                                      | 2026-11-23   |
| [react-rnd](https://www.npmjs.com/package/react-rnd)                             | 10.5.6          | MIT                                      | 2026-12-06   |
| [react-winbox](https://www.npmjs.com/package/react-winbox) (wraps WinBox.js)     | 1.5.0           | MIT (WinBox.js: Apache-2.0)              | 2023-01-02   |
| [KendoReact Window](https://www.npmjs.com/package/@progress/kendo-react-dialogs) | 18.1.0          | Proprietary EULA, free to use for Window | 2026-12-11   |

Release dates are from the npm registry.

## Matrix

| Feature                     | react-winkit                     | Radix Dialog         | MUI Dialog                                 | react-rnd          | react-winbox       | KendoReact Window             |
| --------------------------- | -------------------------------- | -------------------- | ------------------------------------------ | ------------------ | ------------------ | ----------------------------- |
| Dialog role and labelling   | Yes                              | Yes                  | Yes                                        | No                 | No [^wb-aria]      | Partly: no `aria-modal` [^k1] |
| Focus trap (modal)          | Yes, from Radix                  | Yes                  | Yes [^mui-mgr]                             | No                 | No [^wb-aria]      | Yes, when `modal` [^k-focus]  |
| Background hidden from AT   | Yes, from Radix                  | Yes [^radix]         | Yes [^mui-mgr]                             | No                 | No                 | No: overlay only [^k1]        |
| Scroll lock                 | Yes                              | Yes [^radix]         | Yes [^mui-mgr]                             | No                 | No                 | No                            |
| Drag (pointer)              | Yes                              | No                   | Partly: react-draggable recipe [^mui-drag] | Yes                | Yes                | Yes                           |
| Resize (pointer)            | Yes                              | No                   | No                                         | Yes                | Yes                | Yes                           |
| Keyboard move and resize    | Yes                              | No                   | No                                         | No [^rnd]          | No [^wb-aria]      | Yes [^k-keys]                 |
| Stacking and bring-to-front | Yes, Escape goes to the top one  | Partly: nesting only | Partly: nesting only [^mui-mgr]            | No                 | Yes [^wb-z]        | Yes, on focus [^k-z]          |
| Promise results             | Yes (`await open(...)`)          | No                   | No [^promise]                              | No                 | No                 | No                            |
| Reduced motion              | Yes                              | No built-in motion   | Opt-in, off by default [^mui-motion]       | No built-in motion | No built-in motion | No built-in motion            |
| Small screens               | Yes: full-screen sheet           | Unstyled             | Partly: `fullScreen` plus your media query | No                 | No [^wb-mobile]    | No                            |
| Touch drag and resize       | Yes, not tested on a real device | Not applicable       | Depends on react-draggable                 | Yes                | Yes [^wb-touch]    | Not checked                   |

## Findings

- **No library checked covers the whole combination.** The dialog libraries (Radix, MUI)
  get the accessibility right but have no window behaviour. The window libraries
  (react-rnd, WinBox) have the behaviour but no dialog semantics.
- **KendoReact Window comes closest.** It has drag, resize, keyboard move and resize, focus
  containment for modal windows and bring-to-front. It does not set `aria-modal`, does not
  hide the background from assistive technology, does not lock scroll and has no promise
  results. It is free to use, but under a proprietary licence rather than an open-source
  one.
- **react-winkit's dialog accessibility is mostly Radix's.** What react-winkit adds is the
  window behaviour and the manager on top. See [ADR 0001](adr/0001-dialog-primitive.md).
- **Not compared:** how well each feature works, bundle size and behaviour on real
  devices. This page only records whether a feature exists.

## Also looked at

- [react-modal](https://www.npmjs.com/package/react-modal) 3.16.3: an accessible modal
  (`aria-modal`, `aria-hidden` on the app element, Tab kept inside) with no drag or
  resize. Scroll lock is a body class that you style yourself. Last release 2024-12-17.
- [@ebay/nice-modal-react](https://www.npmjs.com/package/@ebay/nice-modal-react) 1.2.13:
  promise-based management for any modal component, with no dialog or window behaviour of
  its own. Last release 2023-10-03.

## Sources

[^radix]: `hideOthers` (from the `aria-hidden` package) and `RemoveScroll` in `dist/index.mjs`.

[^mui-mgr]: `Modal/ModalManager.js` sets `aria-hidden` on siblings and `overflow: hidden` on the container, and tracks nested modals with `isTopModal`. The focus trap is `Unstable_TrapFocus`, used in `Modal/Modal.js`.

[^mui-drag]: The docs' "Draggable dialog" example passes `react-draggable` as the `PaperComponent`. There is no resize.

[^mui-motion]: `styles/createMotion.js` defaults `reducedMotion` to `'never'`. Set `theme.motion.reducedMotion` to `'system'` to follow the OS setting.

[^promise]: The MUI docs point to `material-ui-confirm` for promise-style confirmation dialogs.

[^rnd]: No key handlers in the published `lib/`.

[^wb-aria]: No `role`, `aria-*`, `tabindex` or key handlers in WinBox.js `src/js/`. `modal` is a CSS overlay (`.winbox.modal:after`).

[^wb-z]: `WinBox.prototype.focus` raises the window's `z-index` above the others.

[^wb-mobile]: The WinBox.js README suggests a different view on touch devices.

[^wb-touch]: WinBox.js listens for `touchstart` on its drag and resize handles.

[^k1]: `Window.mjs` renders `role="dialog"` with `aria-labelledby`, and draws a `k-overlay` element when `modal` is set. Kendo's separate `Dialog` component does set `aria-modal`, but it does not drag or resize.

[^k-focus]: `keepFocusInContainer` runs on keydown when `modal` is set.

[^k-keys]: In `Window.mjs`, arrow keys move, Ctrl or Cmd with an arrow key resizes, and Alt with an arrow key minimises or maximises.

[^k-z]: `getMaxZIndex` in `utils.mjs` runs when a window gets focus.
