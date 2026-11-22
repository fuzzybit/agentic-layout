# Introduction

This document records a technical conversation about using CSS Grid to
express *tiling*-like layouts — arrangements in which a rectangular
region is covered exactly, with no gaps and no overlaps, by rectangular
pieces of varying size. The starting point is a three-line CSS Grid
recipe:

    .container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }

    .item {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 100px;
      flex-grow: 1;
      flex-shrink: 1;
    }

That recipe is an *auto-fitted* grid: the browser packs as many
`minmax(150px, 1fr)` columns as fit, then stretches them. It is elegant
and it is well understood, but it is not a tiling — the number of items
and the number of columns are independent, so the last row can be
partially empty.

The conversation builds from that recipe in five steps:

1. A live demo of the auto-fit recipe, with a width slider and an
   `auto-fit` / `auto-fill` toggle, to make the reflow behaviour visible.
2. A hand-authored 12 × 10 irregular layout using `grid-template-areas`,
   to show that explicit placement can express shapes the auto-fit
   recipe cannot.
3. 100 randomly-sized items placed with `grid-auto-flow: row dense`,
   which back-fills holes but cannot prevent them.
4. The same 100 items with `grid-auto-flow` removed, to expose the holes
   that sparse placement leaves behind.
5. A **guillotine binary space partition** of the integer grid, which
   produces an *exact cover* by construction, and a second pass that
   randomises per-track widths and heights without disturbing the cover.

The final section surveys open problems. These are not CSS problems;
they are open problems in combinatorial geometry, rectangular duals,
and VLSI floorplanning. The point of the document is that the CSS Grid
model and the guillotine-BSP model are the same object viewed from two
directions, and that the open problems of one are the open problems of
the other.

## Scope and audience

Readers are assumed to be comfortable with CSS Grid and with basic
discrete geometry. Every claim about browser behaviour is stated
against the CSS Grid Level 2 specification. Every claim about
complexity or exact cover is attributed in the bibliography.

## Terminology

- **Track** — a row or column of the grid, as defined by
  `grid-template-columns` / `grid-template-rows`.
- **Grid area** — a rectangle of cells claimed by one item via
  `grid-column` / `grid-row`.
- **Exact cover** — a set of grid areas such that every cell is covered
  exactly once.
- **Guillotine cut** — a cut that separates one rectangle into two by a
  straight line running the full length of one of its sides.
- **Guillotine partition** — a partition reachable by a finite sequence
  of guillotine cuts.