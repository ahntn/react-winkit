# Roadmap

react-winkit is at 0.x; the API may still change. Features are currently frozen while
the evidence work below is completed.

## Now

- Manual keyboard and screen-reader testing notes, to be published as
  `docs/a11y-notes.md`
- Touch drag and resize tested on a physical device
- Feedback from developers trying the README example from scratch
- Measured package size reported from CI

The comparison with existing dialog and window libraries is in
[docs/comparison.md](docs/comparison.md).

## Next (candidates, not commitments)

- Screen-reader announcement of position and size after keyboard moves
- Revisit the Tab loop inside non-modal windows (see [ADR 0001](docs/adr/0001-dialog-primitive.md))

## Not planned

Form components, drawers, popovers, toasts, persistence inside the library,
non-React targets, and popout windows are out of scope. Geometry can be saved by
the host application via the `onGeometryChange` prop.

## How to influence it

Open an issue. Support is best-effort.
