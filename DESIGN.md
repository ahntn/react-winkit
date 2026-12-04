# Design

Direction: drafting sheet. Window geometry is the thing being measured. Keep it plain.

## Component defaults (`src/styles.css`)

The component sets no font and takes the host's. Hosts theme it through the `--rw-*` variables.

| Variable          | Value                             |
| ----------------- | --------------------------------- |
| `--rw-surface`    | `#ffffff`                         |
| `--rw-text`       | `#10263f`                         |
| `--rw-text-muted` | `#43566e`                         |
| `--rw-border`     | `#7d96b0`                         |
| `--rw-focus`      | `#1d5fd0`                         |
| `--rw-backdrop`   | `rgb(16 38 63 / 0.45)`            |
| `--rw-radius`     | `2px`                             |
| `--rw-shadow`     | `0 8px 24px rgb(16 38 63 / 0.18)` |

## Docs only (`.storybook/`)

- Ground `#eef3f6`, sidebar `#e3ebf1`, linework `#14477a`.
- Rust `#9c3a17` marks measured values and nothing else.
- Headings: Barlow Semi Condensed. Text: Barlow, loaded from Google Fonts. Mono for code only.
- Corners are 2px. Docs previews have a ruled border and no shadow.
- Signature element: the title block showing a window's measured offset and size.
