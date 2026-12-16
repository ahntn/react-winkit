# react-winkit

Accessible React modal that can be dragged and resized by mouse or keyboard, with a modal manager for stacking windows. Public library, MIT licence, published to npm as `react-winkit`.

## Local context

If `AGENTS.local.md` exists in this folder, read it before starting work. It is a private file on the maintainer's machine and is never committed. Contributors can ignore this section.

## Read first

- `PRODUCT.md`: purpose, users and limits
- `DESIGN.md`: styling defaults and docs theme
- `docs/adr/`: why the dialog, geometry, keyboard and manager work as they do. Read the matching ADR before changing that behaviour.
- `docs/TESTING.md`: how testing is set up
- `ROADMAP.md`: what is planned and what is out of scope. Features are frozen for now.

## Rules

- Keep README claims honest. Do not add users, metrics or accessibility claims that have not been checked.
- Geometry maths stays pure in `src/geometry.ts` and is tested without a DOM.
- Add a changeset (`pnpm changeset`) for any change users will notice.

## Commands

```bash
pnpm test         # unit tests
pnpm test:stories # browser tests, needs Chromium
pnpm storybook
pnpm verify       # full check, run before a pull request
```
