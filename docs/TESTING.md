# Testing

111 unit tests run with [Vitest](https://vitest.dev/) in jsdom, plus accessibility checks in a real Chromium browser via Storybook's Vitest plugin.

## Coverage

| Metric     | Coverage          |
| ---------- | ----------------- |
| Statements | 97.9% (475 / 485) |
| Branches   | 93.9% (231 / 246) |
| Functions  | 98.5% (134 / 136) |
| Lines      | 98.0% (450 / 459) |

## What is covered

| Area                | What is covered                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Geometry            | `clampPosition`, `resizeRect`, `fitSize`, coordinate conversions, all 8 resize directions                                                             |
| Cascade             | Modal vs floating, explicit position, slot offset                                                                                                     |
| Layer style         | `zIndex` calc string, undefined layer                                                                                                                 |
| Dismiss handlers    | Escape with/without manager, `shouldCloseOnEscape`, outside click, stacked-window click                                                               |
| Stack order         | `raise` edge cases: id not found, modal id, barrier, already-front                                                                                    |
| Motion presets      | Default, backdrop (no scale), reduced-motion                                                                                                          |
| Modal (integration) | Semantics, focus trap, Tab cycling, focus return, `initialFocus`, close button, Escape, backdrop click, scroll lock, `aria-modal`, `aria-hidden`, axe |
| Keyboard geometry   | Arrow move, Shift+arrow resize, accumulation, modifier guard, sheet breakpoint                                                                        |
| Pointer geometry    | Drag, resize, `pointercancel`, viewport clamp, re-clamp on resize, controlled/uncontrolled                                                            |
| Maximize            | Button, double-click, restore, geometry preserved                                                                                                     |
| Manager             | Three stacked modals, window z-order, `bringToFront`, `dismissAll`, unmount settlement, focus return, Escape routing                                  |
| Store               | Lifecycle (open → closing → exited), outcome immutability, `destroy`, slot reuse                                                                      |

## Running tests

```bash
# Unit tests
pnpm test

# Browser-based Storybook tests
pnpm test:stories

# Both
pnpm verify
```
