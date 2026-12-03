# ADR 0003: Keyboard, motion and small screens

- Status: accepted (2026-12-03)

## Decisions

- **A "Move or resize" button is the keyboard handle.** Arrow keys on the whole dialog would
  steal them from inputs and scrolling. Focus on open still goes to the close button.
- **Arrows step 10px; Shift+arrows move the right or bottom edge.** Keyboard and pointer
  share the same limits (`src/hooks/geometry-transforms.ts`).
- **`AnimatePresence` owns mounting**, so `Modal` keeps the open flag itself and passes
  `forceMount` to Radix.
- **A drag stops hard at the screen edge.** The whole window stays on screen. An earlier
  overshoot and snap-back was removed, because a window should not leave its container.
- **Reduced motion** removes fades and scaling.
- **Maximize is CSS over the same element**, like the sheet, so restore needs no saved copy
  of the position and size.
- **The sheet is CSS over the same element**, so window geometry survives a rotation.
- **Layout size comes from the computed style.** `getBoundingClientRect` includes the enter
  scale, and `offsetWidth` rounds, which wrapped text once the size was fixed.

## Consequences

- Focus returns to the opener when the exit animation ends, not when it starts.
- Screen readers are not told the new position or size after a key press.
- The non-modal Tab loop from ADR 0001 was revisited and stays as a known limitation.
- Touch uses the same pointer events. It has not been tried on a physical device.
