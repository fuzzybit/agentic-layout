# Bibliography

## Standards

- [CSSWG] *CSS Grid Layout Module Level 2*. W3C Candidate
  Recommendation. Section 7.5 (auto-placement algorithm) and section
  7.2.3 (`grid-auto-flow`). https://www.w3.org/TR/css-grid-2/

## Guillotine BSPs and exact covers

- de Berg, M., van Kreveld, M., Overmars, M., and Schwarzkopf, O.
  *Computational Geometry: Algorithms and Applications*, 3rd ed.
  Springer, 2008. Chapters 12 (binary space partitions) and 13
  (Delaunay triangulations, for contrast).
- Paterson, M. S., and Yao, F. F. "Binary partitions with
  applications to minimal-weight quadtrees." *Journal of the ACM*
  37(4), 1990. The origin of the `Θ(n log n)` lower bound.
- Tóth, C. D. "Binary space partitions for disjoint line segments:
  tight bounds." *Discrete & Computational Geometry* 51, 2014. The
  matching upper and lower bound for line segments.

## Rectangular duals and floorplanning

- Koźmiński, K., and Kinnen, E. "Rectangular duals of planar graphs."
  *Networks* 15(2), 1985. The original characterisation.
- Bhasker, J., and Sahni, S. "A linear algorithm to find a rectangular
  dual of a planar triangulated graph." *Algorithmica* 1, 1986.
- Yeap, G. K. H., and Sarrafzadeh, M. "Floor planning by graph dualization:
  2-connected planar graphs." *SIAM Journal on Computing* 22(5), 1993.
  The paper that separates slicible from non-slicible duals.

## Maximum independent set of rectangles

- Lokshtanov, D., and Misra, P. "A constant factor approximation for
  the maximum independent set of rectangles." *Proceedings of the
  Twenty-Eighth Annual ACM-SIAM Symposium on Discrete Algorithms*, 2017.
- Mitchell, J. S. B. "Approximation schemes for independent set and
  sparse subsets of polygons." *Journal of the ACM* 66(4), 2019.

## Treemaps and squarified layouts

- Bruls, M., Huizing, K., and van Wijk, J. J. "Squarified treemaps."
  *Proceedings of the Joint Eurographics and IEEE TCVG Symposium on
  Visualization*, 2000. The source of the "cut the longer side, then
  pick the cut that makes the piece closest to a square" heuristic
  used in the `split()` routine.

## Verification and reproducibility

- Knuth, D. E. *The Art of Computer Programming, Volume 4A:
  Combinatorial Algorithms, Part 1*. Addison-Wesley, 2011. Section
  7.2.2.1 (Algorithm X, Dancing Links) — the general exact-cover
  solver, of which guillotine partitioning is the polynomial-time
  special case.
- Mulberry32, the seeded PRNG used in the demos, is a small public-domain
  generator by Tommy Ettinger. Reproduced in `code/` so the layouts are
  reproducible without a dependency.