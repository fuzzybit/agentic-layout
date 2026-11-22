# The conversation

## The original recipe

The conversation opened with a request to demonstrate the following
CSS:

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

The demo (file `code/auto-fit-minmax-demo.html`) pairs the recipe with a width
slider and an `auto-fit` / `auto-fill` toggle. Three behaviours are
worth naming:

- `auto-fit` **collapses** empty tracks, so existing items stretch to
  fill the row.
- `auto-fill` **keeps** empty tracks, so items stay at their natural
  size and the row can end in empty cells.
- `.item`'s `flex-grow` / `flex-shrink` govern the flex children of
  the item, not the grid cell the item occupies. The item fills its
  cell because `align-self` and `justify-self` default to `stretch`.

At a container width of about 1100 px the demo shows five columns; at
about 700 px, four; at about 400 px, two; below about 300 px, one.

## Moving to a hand-authored irregular layout

The next step replaced auto-placement with an explicit 12 × 10 layout
built from `grid-template-areas`. Twenty named areas (`a` through `t`)
occupy spans ranging from 1 × 1 to 3 × 7. The relevant fragment:

    .container {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      grid-template-rows: repeat(10, 90px);
      gap: 0.75rem;
      grid-template-areas:
        "a a a a a a a b b b c c"
        "a a a a a a a b b b c c"
        "a a a a a a a d d d e e"
        "f f g g g h h h h h h h"
        "f f g g g i i i i i i i"
        "j j k k k k k k l l l l"
        "j j m m m m m m l l l l"
        "n n n o o o p p p q q q"
        "n n n o o o p p p q q q"
        "r r r r s s s s t t t t";
    }

Two lessons emerge. First, `grid-template-areas` is expressive enough
for a designer to draw a layout by hand, but it is not programmable.
Second, every row of the template string must have the same number of
tokens, which means hand-authored layouts do not scale to tens of items.

## Random spans, dense placement

The third step generated 100 items with random spans and placed them
with `grid-auto-flow: row dense` (file `code/100-randomly-spanning-grid-items.html`). The
span distribution is a small bucket table:

    { p: 0.50, cs: 1, rs: 1 }   // half the items are 1×1
    { p: 0.18, cs: 2, rs: 1 }
    { p: 0.12, cs: 1, rs: 2 }
    { p: 0.08, cs: 3, rs: 1 }
    { p: 0.05, cs: 2, rs: 2 }
    { p: 0.04, cs: 1, rs: 3 }
    { p: 0.02, cs: 4, rs: 1 }
    { p: 0.01, cs: 2, rs: 3 }

With `dense`, a later small item can be pulled back into a hole left by
an earlier wide item. The layout looks compact. It is **not** an exact
cover: the algorithm is a greedy first-fit with backtracking only within
the current row, and it does not promise that every cell is used.

## Sparse placement, holes exposed

Removing `grid-auto-flow` reverts the algorithm to its default (`row`,
sparse). Sparse placement never backtracks: when a wide item does not
fit in the tail of the current row, the cursor advances to the next row
and the skipped cells stay empty forever. The same 100 items now occupy
*more* rows than in the dense version, and the extra rows contain
visible holes on the right-hand edge. This is the failure mode that
`dense` exists to hide.

## The mathematical fix: guillotine BSP

The fifth step reframed the problem. Instead of generating items and
letting the placement algorithm find a home for each, generate the
*partition first* and hand integer coordinates to CSS Grid.

The algorithm is a guillotine binary space partition (file
`code/100-piece-guillotine-tiling.html`):

1. Start with the whole board: a single rectangle covering the 20 × 20
   integer grid.
2. While there are fewer than 100 rectangles, choose one rectangle by
   weight proportional to its area, and cut it in two along one of its
   full sides, at an integer offset.
3. After 99 cuts there are exactly 100 rectangles, and — by induction —
   every cut preserves the covered area, so the result is an **exact
   cover**: no gaps, no overlaps.

Each rectangle is then placed with:

    gridColumn = `${r.x + 1} / span ${r.w}`;
    gridRow    = `${r.y + 1} / span ${r.h}`;

Grid lines are 1-based, so the `+1` is the only bridge needed between
the mathematical coordinates and the CSS coordinates.

The demo includes a `verify()` function that rasterises the 100
rectangles into a 20 × 20 integer array and asserts that every cell has
count `1`. If the algorithm ever produced an overlap or a gap, the
status badge would turn red rather than lie about it.

## Variable track widths and heights

The final refinement added a second, independent random pass over the
*tracks* (file `code/100-piece-tiling-variable-tracks.html`). The partition is unchanged;
each column track and each row track receives its own `fr` weight drawn
from a log-normal-like distribution controlled by a "warp" slider:

    function trackWeights(n, rand, warp) {
      const w = new Array(n);
      for (let i = 0; i < n; i++) w[i] = Math.exp((rand() - 0.5) * warp);
      const sum = w.reduce((a, b) => a + b, 0);
      return w.map(x => x * n / sum);
    }

At `warp = 0` the tracks are uniform and the grid is a regular lattice.
At `warp = 2` the widest track is several times the narrowest. Because
the partition is cached on the seed and the track weights use a
separate PRNG stream, dragging the warp slider never reshuffles which
rectangle sits where — it only changes the ruler the rectangles are
measured against.

## What CSS Grid can and cannot express

Three properties are worth separating:

| Property | Guaranteed by |
|---|---|
| Each column has its own width | `grid-template-columns` with per-track `fr` |
| Each row has its own height | `grid-template-rows` with per-track `fr` |
| Each rectangle lands on integer grid lines | `grid-column: x+1 / span w` |

What CSS Grid *cannot* give, without nesting, is per-row column
splitting — that is, a layout in which row 1 is cut at 30 / 70 and
row 2 is cut at 20 / 50 / 30. That would require each horizontal band
to be its own grid, which in turn forbids rectangles that span multiple
bands. The choice between global tracks and per-row splits is the same
choice that appears in VLSI floorplanning between *slicible* and
*non-slicible* floorplans.