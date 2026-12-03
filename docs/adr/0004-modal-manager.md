# ADR 0004: Modal manager

- Status: accepted (2026-12-03)

## Decisions

- **One XState machine per entry** (`open`, `closing`, `closed`); a plain store keeps the
  stack. Both are tested without a DOM. `useSyncExternalStore` connects them to React.
- **The opened component renders its own `<Modal>`**, which picks up the manager from
  context. All `Modal` props stay available.
- **A modal entry is a barrier.** It never moves and nothing moves across it. So modals
  keep their mount order, which is the order Radix assumes; only windows reorder.
- **Bring-to-front changes `z-index`, not the DOM**, so no window remounts.
- **The manager routes Escape.** Radix tells the last mounted layer, which after a
  bring-to-front is not the front window.
- **A click in another window never dismisses a modal**, although Radix counts it as outside.
- **Scroll lock is Radix's.** `react-remove-scroll` already counts locks, and only modal
  entries render the overlay that holds one.
- **The promise settles after the exit animation**, once focus has been restored.

## Consequences

- A component that renders no `<Modal>` leaves its promise pending.
- Unmounting the provider dismisses everything.
- Windows opened without a `defaultPosition` all start centred, on top of each other.
- Bring-to-front does not reorder the page for assistive technology or Tab.
- `close` accepts only the component's value type, but the store holds it untyped.
