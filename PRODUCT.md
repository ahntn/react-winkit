# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, in this order:

1. React developers who might install it and need to integrate it correctly.
2. Contributors who want to understand the behaviour, the code and the decisions.

## Product Purpose

A public library: an accessible, draggable and resizable React modal plus a modal
manager. Success is a developer being able to use it from the docs alone.

## Positioning

Window management in one library: drag, resize, stacking, bring-to-front and
promise-based results together. See `docs/comparison.md` for how existing libraries
compare.

## Operating Context

Read through the GitHub README, the npm page and the Storybook site on GitHub Pages. The component
itself runs inside a host application, which owns the surrounding look.

## Capabilities and Constraints

- React and strict TypeScript; Radix Dialog for focus trap and scroll lock; motion;
  XState. Plain CSS themed with `--rw-*` variables, no Tailwind.
- Published to npm as `react-winkit` (0.x). No persistence in the library.
- Known limitations are listed in the README and stay stated.
- Own API and names only (clean-room).

## Brand Commitments

The name `react-winkit` and the `--rw-*` variable names. Everything visual is open.

## Evidence on Hand

Tests, Storybook stories and `docs/adr/`. No users, production use, testimonials or
usage metrics; none may be claimed. Size or performance numbers must be measured in this
repository. No logo, screenshots or GIF yet.

## Product Principles

- Show the window behaviour working before describing it.
- State limits plainly.
- Keep the code and the docs small enough to explain.
- The component adapts to its host; it does not impose a brand.

## Accessibility & Inclusion

Keyboard operation for moving and resizing, correct dialog semantics and focus return,
and `prefers-reduced-motion`. Screen reader announcement of geometry is a known gap.
