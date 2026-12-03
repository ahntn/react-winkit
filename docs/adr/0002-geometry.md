# ADR 0002: Window geometry

- Status: accepted (2026-12-03)

## Decisions

- **Position is an offset from the centred placement.** The window stays in normal flow, so
  it sizes to its content until the user resizes it, and a stored position still makes
  sense on another screen size.
- **Every edge resize also translates.** A centred box that grows by `d` grows by `d / 2`
  on both sides. Pinning the opposite edge needs a shift on all edges, not only top and left.
- **Motion values, not React state.** Pointer moves write straight to the DOM. Controlled
  props are copied into the same motion values.
- **Maths is pure** (`src/geometry.ts`) and tested without a DOM.
- **"Reachable" means the whole header is on screen.** The body may hang off the bottom.

## Consequences

- Controlled means controlled: if the parent ignores `onGeometryChange`, nothing moves.
- Control `position` and `size` together or neither when resizing. With only one controlled,
  the opposite edge is not pinned until the parent sends the matching value.
- Uncontrolled geometry resets each time the modal opens. Store it in the parent to keep it.
- `minSize` and `maxSize` limit user resizing, not values passed in by the parent.
- The viewport margin assumes a 16px root font size, to match `2rem` in the CSS.
- Content that changes the automatic size does not trigger a re-clamp.
