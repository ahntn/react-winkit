# Design

Direction: drafting sheet. Window geometry is the thing being measured. Keep it plain.

## Component defaults (`src/styles.css`)

The component sets no font and takes the host's. Hosts theme it through the `--mk-*` variables.

| Variable          | Value                             |
| ----------------- | --------------------------------- |
| `--mk-surface`    | `#ffffff`                         |
| `--mk-text`       | `#10263f`                         |
| `--mk-text-muted` | `#43566e`                         |
| `--mk-border`     | `#7d96b0`                         |
| `--mk-focus`      | `#1d5fd0`                         |
| `--mk-backdrop`   | `rgb(16 38 63 / 0.45)`            |
| `--mk-radius`     | `2px`                             |
| `--mk-shadow`     | `0 8px 24px rgb(16 38 63 / 0.18)` |

## Docs only (`.storybook/`)

- Ground `#eef3f6`, sidebar `#e3ebf1`, linework `#14477a`.
- Rust `#9c3a17` marks measured values and nothing else.
- Headings: Barlow Semi Condensed. Text: Barlow, loaded from Google Fonts. Mono for code only.
- Corners are 2px. Docs previews have a ruled border and no shadow.
- Signature element: the title block showing a window's measured offset and size.
