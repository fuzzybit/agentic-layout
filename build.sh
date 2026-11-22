#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

pandoc \
  --from markdown+smart+raw_html \
  --pdf-engine=xelatex \
  --toc --toc-depth=2 \
  --number-sections \
  --syntax-highlighting=tango \
  --metadata title="CSS Grid as Guillotine BSP" \
  --metadata author="Anonymous (AI-assisted)" \
  --metadata date="$(date -u +%Y-%m-%d)" \
  00-frontmatter.md \
  01-introduction.md \
  02-conversation.md \
  03-conclusion.md \
  04-bibliography.md \
  05-ai-disclosure.md \
  -o css-grid-tiling-notes.pdf

echo "wrote css-grid-tiling-notes.pdf"