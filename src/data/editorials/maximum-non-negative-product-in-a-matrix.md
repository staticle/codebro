Find the path from the top-left to the bottom-right of `grid`, moving only right or down, maximizing the product of visited cells - then return that product modulo $10^9+7$, or -1 if the maximum product is negative.

The naive trap is a DP storing only the maximum product per cell. That fails with negatives: the minimum product at a cell may be very negative, and multiplying it by another negative cell yields a larger result than the maximum would. `grid` values lie in $[-4, 4]$ and include zeros and negatives, so both extremes must be tracked.

## Approach

- Define `f[i][j] = [min product, max product]` over all paths from `(0,0)` to `(i,j)`.
- The start cell has both values equal to `grid[0][0]`.
- Process cells in row-major order. For each cell with value `x`, consider the top and left predecessors.
- For a predecessor with extremes `[a, b]`, the candidates are `a*x` and `b*x` - every path through that predecessor has a product equal to one of the predecessor products times `x`.
- Take the minimum and maximum over all candidates from both predecessors.
- The answer is the maximum at the last cell; return -1 if it is negative, else the value modulo $10^9+7$.

```text
for i in 0 .. m-1:
    for j in 0 .. n-1:
        x = grid[i][j]
        if i == 0 and j == 0:
            f[i][j] = [x, x]
            continue
        mn, mx = +inf, -inf
        for (a, b) in [f[i-1][j] if i > 0, f[i][j-1] if j > 0]:
            mn = min(mn, a*x, b*x)
            mx = max(mx, a*x, b*x)
        f[i][j] = [mn, mx]
ans = f[m-1][n-1][1]
return -1 if ans < 0 else ans mod (10^9 + 7)
```

The invariant is that `f[i][j]` holds the true minimum and maximum over all paths to `(i,j)`. Every path to `(i,j)` arrives from the top or the left, and its product is the predecessor's product times `x`. For a fixed `x`, multiplying a set by `x` maps its extremes to its extremes: if `x >= 0` the minimum maps to the minimum and the maximum to the maximum; if `x < 0` they swap. So knowing only `[min, max]` of each predecessor is sufficient - no interior value can become the new extreme. Induction over the row-major order gives correctness at every cell.

## Complexity

- **Time:** $O(mn)$ - constant work per cell.
- **Space:** $O(mn)$ for the two values per cell, reducible to $O(n)$ with rolling rows.

## Edge cases

- Single cell with a negative value: -1.
- A zero anywhere on a path makes the product 0, which is non-negative: `[[1,3],[0,-4]]` gives 0.
- All paths negative (an odd number of negatives everywhere): -1, as in the first example.
- The maximum product itself may be huge ($4^{29}$ at most), so the reference uses 64-bit arithmetic and takes the modulo only after choosing the maximum - never before.
