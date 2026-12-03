# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, in this order:

1. Engineers and hiring managers reviewing the work, who have a few minutes to judge the
   behaviour, the code and the decisions.
2. React developers who might install it and need to integrate it correctly.

## Product Purpose

A portfolio project: an accessible, draggable and resizable React modal plus a modal
manager. Success is a reviewer seeing what it does and how it was built, and a developer
being able to use it from the docs alone.

## Positioning

Window management in one library: drag, resize, stacking, bring-to-front and
promise-based results together.

## Operating Context

Read through the GitHub README and a Storybook site (not deployed yet). The component
itself runs inside a host application, which owns the surrounding look.

## Capabilities and Constraints

- React and strict TypeScript; Radix Dialog for focus trap and scroll lock; motion;
  XState. Plain CSS themed with `--mk-*` variables, no Tailwind.
- Not published to npm yet. No persistence in the library.
- Known limitations are listed in the README and stay stated.
- Own API and names only (clean-room).

## Brand Commitments

The name `modal-kit` and the `--mk-*` variable names. Everything visual is open.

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
