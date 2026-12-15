# Repository guidance

## Project shape

This repository is a prose document about CSS Grid, exact-cover tiling,
and guillotine binary space partitions, plus standalone browser demos.
It is not a package or application: there is no dependency manifest,
application server, or automated test suite.

- `README.md` is the source of truth for PDF build requirements and commands.
- `00-frontmatter.md` through `05-ai-disclosure.md` are concatenated, in
  numeric order, by `build.sh` into `css-grid-tiling-notes.pdf`.
- `code/*.html` are self-contained HTML/CSS/JavaScript demos with no build
  step or external dependencies. Open a file directly in a browser.
- `.mcp.json` enables the Playwright MCP server for browser-based inspection
  and interaction with the standalone HTML demos.
- Keep generated PDF content and source Markdown changes in sync: editing
  the Markdown without rebuilding leaves `css-grid-tiling-notes.pdf` stale.

## Build

Requirements:

- Pandoc 3.0 or newer
- A LaTeX engine: `xelatex` or `lualatex`
- `DejaVu Sans` and `DejaVu Sans Mono`

Run the PDF build from the repository root:

```sh
./build.sh
```

The script is Bash and uses `xelatex`. On Windows, run it from Git Bash or
another Bash environment. It changes to the repository directory before
running Pandoc, writes `css-grid-tiling-notes.pdf`, and uses the current
UTC date as the document date.

The equivalent manual Pandoc command is documented in `README.md`.

There are no lint or automated test commands. For interactive verification:

- Open `code/auto-fit-minmax-demo.html` and resize the stage or the width
  slider to check `auto-fit`/`auto-fill` behavior.
- Open `code/100-piece-guillotine-tiling.html` and regenerate or change the
  rectangle count; the status badge must report an exact cover with no
  overlaps.
- Open `code/100-piece-tiling-variable-tracks.html` and move the warp slider;
  topology should remain unchanged while track proportions change.
- Open the dense and sparse packing demos together to compare
  `grid-auto-flow: row dense` with default sparse packing.

## Architecture and invariants

The central technical model has two layers:

1. Generate a guillotine partition as integer rectangles:
   `{ x, y, w, h }`, where `x` and `y` are zero-based grid offsets.
2. Render each rectangle in CSS Grid by converting integer coordinates to
   1-based CSS lines with `gridColumn = x + 1` and
   `gridRow = y + 1`, using `span w` and `span h`.

The 20 x 20 exact-cover demos are the reference implementation. Keep the
partition and verification logic separated: `partition()` builds rectangles,
while `verify()` rasterizes them into a 20 x 20 array and checks coverage and
overlap counts.

Seeded Mulberry32 generators make layouts reproducible. Where topology and
geometry are separate, use independent PRNG seeds or streams so changing
track warp does not alter the partition.

The Markdown `02-conversation.md` is the narrative map of the demos:
auto-fit, explicit areas, dense placement, sparse placement, guillotine
partitioning, and variable tracks. Update or add demo references in the
numbered Markdown when changing the demonstration set.

## Code conventions

- HTML demos are intentionally dependency-free and self-contained:
  embedded `<style>` and `<script>` blocks, plain DOM APIs, and no module or
  package setup.
- Render generated item sets through `DocumentFragment` and replace the
  container contents before appending, rather than adding nodes one by one
  to the live grid.
- The visual language is consistent across demos: dark theme, compact
  system fonts, 1 px or small borders, rounded cards, tabular numerals,
  and restrained blue/purple status and track colors.
- Preserve accessibility behavior in interactive demos: visible controls,
  button state via `aria-pressed` where appropriate, titles/ARIA labels,
  keyboard-focusable bars or controls, and `prefers-reduced-motion` only
  when adding motion.
- Treat exact-cover claims as empirical checks for generated seeds unless a
  formal invariant is added. Do not describe `grid-auto-flow: row dense` as
  an exact-cover guarantee.
- Keep CSS Grid placement coordinates explicit for tiling demos. Do not
  replace integer rectangle placement with auto-placement unless the demo
  is deliberately illustrating dense or sparse auto-placement.
- Preserve the disclosures and licensing notes in `05-ai-disclosure.md`
  when changing generated code or prose. Its code is currently licensed
  under CC0 1.0 and the prose under CC BY 4.0.
