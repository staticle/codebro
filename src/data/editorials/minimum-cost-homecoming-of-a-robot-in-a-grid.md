A robot stands at `startPos = [x0, y0]` in an `m x n` grid and must reach `homePos = [x1, y1]`. Moving into row `r` costs `rowCosts[r]` regardless of column, and moving into column `c` costs `colCosts[c]` regardless of row. All costs are non-negative. Return the minimum total cost.

The grid can be as large as `10^5 x 10^5`, so searching over cells - BFS or Dijkstra on the grid - is hopeless. The naive trap is to think the shape of the path matters. It does not: only which rows and columns get entered, and how often.

## The key observation

A move changes exactly one coordinate, and its price depends only on the coordinate entered. So a path's total cost splits into a row bill plus a column bill, and the two can be optimized independently. To get from `x0` to `x1` the robot must enter every row strictly between them, plus `x1` itself - each at least once. Because costs are non-negative, entering a row more than once never helps: a monotone path that walks straight toward home pays exactly that unavoidable bill and nothing more.

## Approach

The reference solution computes the two bills with slice sums:

- If `x0 < x1`, the row bill is `sum(rowCosts[x0 + 1 : x1 + 1])`; otherwise it is `sum(rowCosts[x1 : x0])`, which also handles `x0 == x1` because the slice is empty.
- The column bill is the same expression over `colCosts` and `y0, y1`.
- Return the sum.

```text
function minCost(startPos, homePos, rowCosts, colCosts):
    (x0, y0) = startPos
    (x1, y1) = homePos
    dx = 0
    if x0 < x1: for r in x0+1 .. x1: dx += rowCosts[r]
    else:       for r in x1 .. x0-1: dx += rowCosts[r]
    dy = 0
    if y0 < y1: for c in y0+1 .. y1: dy += colCosts[c]
    else:       for c in y1 .. y0-1: dy += colCosts[c]
    return dx + dy
```

For correctness, fix any path and let `t(r)` be how many times it enters row `r`. The row coordinate starts at `x0`, ends at `x1`, and changes by one per vertical move, so every row between the endpoints is entered at least once. The row bill is $\sum t(r) \cdot \text{rowCosts}[r]$, which is at least the sum over the rows in between since all costs are non-negative. A monotone path attains exactly that lower bound, and the same argument applies to columns. The two dimensions are independent because horizontal moves never change the row bill and vice versa, so `dx + dy` is optimal.

## Complexity

- **Time:** $O(m + n)$ - two slice sums over at most all rows and columns.
- **Space:** $O(1)$ extra.

## Edge cases

- `startPos == homePos`: both slices are empty, returns `0`.
- A single row (`m = 1`): only the column bill is paid.
- Zero-cost rows or columns: the bill can be `0` even when the robot must move.
- Home above or to the left of the start: the `else` slice `[x1 : x0]` sums exactly the rows entered when moving up, and likewise for columns.
- The maximum total is about $2 \cdot 10^9$ (each dimension up to $10^5$ entries of $10^4$), which still fits a signed 32-bit integer - the reference relies on that and on Python's unbounded `int`.
