# ADR 0001: Dialog primitive

- Status: accepted (2026-12-03)

## Context

`Modal` needs a portal, focus trap, scroll lock, `aria-modal`, labelled/described-by wiring
and focus return. Two candidates: a headless primitive (Radix Dialog) or the native
`<dialog>` element.

Two product requirements decide this more than the feature list does:

1. **Several windows open at once, with bring-to-front.** The manager must be able to
   reorder windows by click or focus.
2. **Dimensions stay dynamic.** The modal sits in normal flow, centred by a flex wrapper.
   Dragging applies a transform; an explicit width/height is set only after a resize.

## Options

|                                       | Radix Dialog                              | Native `<dialog>`                                                                                    |
| ------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Focus trap, Escape, `aria-labelledby` | Built in                                  | Focus and Escape built in; labelling by hand                                                         |
| Scroll lock                           | Built in (`react-remove-scroll`)          | Manual                                                                                               |
| Z-order                               | Plain `z-index`, we control it            | Top layer, ordered by open time. Reordering means closing and reopening, which loses state and focus |
| Non-modal windows                     | `modal={false}`                           | `show()` is not in the top layer, so it gets a different stacking behaviour from `showModal()`       |
| Tests in jsdom                        | Work (spiked)                             | `showModal` is not implemented; would need a polyfill or a real browser                              |
| Exit animation with `motion`          | `forceMount` + `AnimatePresence` (spiked) | Awkward, the element must stay open while animating                                                  |
| Cost                                  | One runtime dependency                    | None                                                                                                 |

## Decision

Use **Radix Dialog**, `Root`/`Portal`/`Overlay`/`Content`/`Title`/`Description`/`Close` only.
Drag, resize, the manager and its state machine are written in this repo.

## Consequences

Findings from building milestone 1 (each has a test):

- **Focus return is ours.** Radix restores focus only to its own `Dialog.Trigger`. `Modal`
  records the focused element on open and restores it on close. The manager will record
  the opener explicitly, because some browsers do not focus a button on click.
- **No Radix overlay when non-modal.** A non-modal window with a backdrop draws a
  click-through `div` instead.
- **`aria-modal` is ours.** Radix hides the siblings with `aria-hidden` but does not set
  `aria-modal`; we set it for modal windows only.
- **Known limitation: Tab wraps inside a non-modal window.** Radix always sets `loop` on its
  focus scope, so Tab cannot leave the window forwards. Escape and the close button still
  work. If this proves unacceptable, the fallback is to render non-modal windows without
  `Dialog.Content`.
- **Escape ordering needs checking.** Radix orders layers by mount time. After a bring-to-front
  the manager must route Escape itself. Verified in milestone 4.
- The accessibility story is partly Radix's; the README says so.
