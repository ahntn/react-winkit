# modal-kit

> **This is a portfolio project.** It is not used in production and has no users.
> Any number in this README is measured in this repository.

An accessible React modal (draggable and resizable) plus a modal manager.
Work in progress: milestone 4 of 5.

## Status

- `Modal`: portal, focus trap, scroll lock, ARIA, modal and non-modal modes.
- Drag by the header and resize from edges and corners, with pointer events. Controlled or
  uncontrolled geometry, size limits, viewport clamping.
- Keyboard: focus "Move or resize", then arrows move and Shift+arrows resize. Escape closes.
- Enter, exit and snap-back motion, respecting `prefers-reduced-motion`.
- Below 640px (`sheetBreakpoint`): a full-screen sheet with moving and resizing off.
- Manager: `ModalProvider` and `useModals().open(Component, props)`, which resolves to
  `{ status: 'closed', value }` or `{ status: 'dismissed' }`. Stacking, bring-to-front,
  Escape and focus return.
- Touch is not yet tested on a physical device.

See `docs/adr/` for design decisions.
