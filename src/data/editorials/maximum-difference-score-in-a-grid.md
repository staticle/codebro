Every move goes from a cell to any cell strictly below or to the right of it, and the score of a move is the destination value minus the source value. You may start anywhere but must make at least one move. With up to $10^5$ cells, enumerating pairs of cells or simulating paths is the trap; the grid's down/right partial order is what makes a single linear pass enough.

## The key observation

The scores along a path telescope. For a path $v_0 \to v_1 \to \dots \to v_t$,

$$(v_1-v_0) + (v_2-v_1) + \dots + (v_t-v_{t-1}) = v_t - v_0.$$

Intermediate stops are irrelevant: the best total score is simply the largest `grid[b] - grid[a]` over pairs where `a` is weakly above-left of `b` and `a != b`. The inequality encodes the "at least one move" rule, which is why an all-decreasing grid still returns a negative answer.

## Approach

Let `f[i][j]` be the minimum value in the rectangle spanned by rows `0..i` and columns `0..j`. Before overwriting it, `mi = min(f[i-1][j], f[i][j-1])` is the minimum over exactly the cells that can reach `(i, j)` - the rectangle minus `(i, j)` itself - so `grid[i][j] - mi` is the best score of a move ending there. Track the maximum of that expression, then set `f[i][j] = min(grid[i][j], mi)`. Missing neighbors are treated as infinity.

```text
ans = -infinity
for i in 0..m-1:
    for j in 0..n-1:
        mi = infinity
        if i > 0: mi = min(mi, f[i-1][j])
        if j > 0: mi = min(mi, f[i][j-1])
        ans = max(ans, grid[i][j] - mi)
        f[i][j] = min(grid[i][j], mi)
return ans
```

The invariant is that after processing `(i, j)`, `f[i][j]` equals the minimum over the whole prefix rectangle: the two overlapping sub-rectangles cover every cell of it except `(i, j)`, which is folded in by the final `min`. Consequently `mi` is the minimum over all valid starting cells for a move ending at `(i, j)`, and the telescoping identity says the best path ending there is exactly `grid[i][j] - mi`. Every cell is considered as an endpoint, so the maximum over all endpoints is the maximum over all valid start/end pairs, and each such pair is realizable by a single move.

## Complexity

- **Time:** `O(m n)` - constant work per cell.
- **Space:** `O(m n)` for `f`; keeping only the previous row reduces this to `O(n)`.

## Edge cases

- Strictly decreasing grid: every move loses value, and the answer is the least-negative one-move score, never `0`.
- Single row or single column: only right or down moves exist, and the bounds checks handle it without special cases.
- Equal neighboring values: a score of `0` is possible and correct.
- The first cell has no predecessor, so `mi` stays infinite there and contributes nothing to `ans`.
- Values are positive and bounded by $10^5$, so the answer fits comfortably in a 32-bit integer.
