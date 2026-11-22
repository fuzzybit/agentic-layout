# Building the PDF

Requirements: pandoc (≥3.0), a LaTeX engine (xelatex or lualatex),
and the fonts `DejaVu Sans`, `DejaVu Sans Mono`.

## One-shot build

    ./build.sh

Output: `css-grid-tiling-notes.pdf`

## Manual build

    pandoc \
      --from markdown+smart+raw_html \
      --pdf-engine=xelatex \
      --toc --toc-depth=2 \
      --number-sections \
      --highlight-style=tango \
      --metadata title="CSS Grid as Guillotine BSP" \
      --metadata author="Anonymous (AI-assisted)" \
      --metadata date="2026-11-18" \
      00-frontmatter.md \
      01-introduction.md \
      02-conversation.md \
      03-conclusion.md \
      04-bibliography.md \
      05-ai-disclosure.md \
      -o css-grid-tiling-notes.pdf

The five code files under `code/` are referenced by the document but
are not inlined by pandoc; they ship alongside the PDF as plain HTML.