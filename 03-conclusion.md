# Conclusion

The conversation's arc is small but complete: a well-known CSS Grid
recipe, an attempt to bend that recipe into irregular layouts, the
discovery that neither `dense` nor `sparse` placement guarantees an
exact cover, and the substitution of a *constructive* algorithm that
produces one by definition.

The lesson generalises. When a layout's *topology* is the thing you
care about, generate the topology first as a discrete object (a
guillotine partition of an integer grid) and let the renderer do only
the geometry (map integer lines to CSS tracks). The reverse order — pick
sizes first, hope the placement algorithm closes the gaps — works for
loose layouts like the original `auto-fit` recipe, but it stops working
the moment "no gaps" becomes a requirement.

Three claims are worth carrying away:

1. **Dense placement is not a tiling.** `grid-auto-flow: row dense`
   reduces visible holes; it does not eliminate them. An exact cover
   has to be established by construction.
2. **Guillotine partitions are the cheapest exact covers.** They are
   always realisable, always verifiable in linear time, and always
   expressible in CSS Grid with a single `grid-column` / `grid-row`
   pair per item.
3. **The interesting open problems live one level below the CSS.**
   They concern the size, height, and separability of binary space
   partitions as mathematical objects — see the next section.

The five HTML files under `code/` are self-contained and can be opened
directly in a browser. They are not screenshots; they are the
artefacts the conversation actually produced.