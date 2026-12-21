A binary grid is given, up to `1000 x 1000`, with at least one `1`, and you must return the minimum area of an axis-parallel rectangle that contains every `1`. With a grid that large, enumerating rectangles (`O(m^2 n^2)` of them) is hopeless, and running a search from every `1` is unnecessary - the answer depends only on how far the ones spread, not on the shape of the cluster.

## The key observation

The smallest covering rectangle is exactly the bounding box of the ones: its top edge is the smallest row containing a `1`, its bottom edge the largest such row, and likewise for columns. Any covering rectangle must reach those extremes, and the bounding box itself covers every `1` by definition.

## Approach

- Scan the grid once, tracking four extremes: `top`/`left` (minimum row/column of a `1`) and `bottom`/`right` (maximum row/column).
- Initialize the minima to infinity and the maxima to negative infinity; the guarantee of at least one `1` means they are always replaced.
- Return `(bottom - top + 1) * (right - left + 1)`.

```text
top = left = infinity
bottom = right = -infinity
for i, row in grid:
    for j, x in row:
        if x == 1:
            top = min(top, i)
            bottom = max(bottom, i)
            left = min(left, j)
            right = max(right, j)
return (bottom - top + 1) * (right - left + 1)
```

Take any rectangle `[r1, r2] x [c1, c2]` that contains all ones. For every `1` at `(i, j)` we have `r1 <= i <= r2` and `c1 <= j <= c2`, so `r1 <= top`, `r2 >= bottom`, `c1 <= left`, `c2 >= right`; its area is therefore at least `(bottom - top + 1) * (right - left + 1)`. The bounding box achieves that bound, so it is optimal.

## Complexity

- **Time:** `O(m n)` - one visit per cell.
- **Space:** `O(1)` - four counters.

## Edge cases

- A single `1`: all extremes coincide, area `1`.
- Ones confined to one row (or column): one dimension of the box is `1`.
- Ones in opposite corners: the box is the whole grid, area `m * n`.
- Every cell is `1`: the same full-grid answer.
- Zeros only: excluded by the constraints; the sentinels would produce a garbage value, so no special case is needed.
