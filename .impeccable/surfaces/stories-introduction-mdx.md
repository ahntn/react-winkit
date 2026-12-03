---
version: 1
slug: "stories-introduction-mdx"
primary_target: "stories/introduction.mdx"
related_targets: [".storybook/preview.css","src/styles.css"]
---

# Storybook docs and default component theme

Scope: Storybook (Introduction page, autodocs, manager chrome) and the --mk-* defaults. Mode: read.
Audience: reviewers first, then React developers. Job: understand the window behaviour and try it.
Constraints: only the name and --mk-* names are fixed. The component imposes no brand on a host. Nothing too decorative.

## Direction contract

THESIS: The docs are a drawing sheet where window geometry is what gets measured; refuses the generic white component-library page.

OWN-WORLD: Pale blue-grey drafting ground, deep blue linework, one rust colour for measurements only, Barlow Semi Condensed headings, Barlow reading text, square 2px corners, a title block that closes a sheet.

STORY: A reader sees what a window can do, opens one, watches its real position and size change, then reads the props.

FIRST VIEWPORT: Sheet index in the sidebar; reading column with the name, one-sentence answer and move/resize explanation; code sample; live example with its measured readout below.

FORM: Drafting Sheet, position 1 on the grounded list, chosen by the user over the rolled direction. seed:29beb2aeb891dfc9

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
