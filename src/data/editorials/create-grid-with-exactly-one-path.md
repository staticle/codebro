We must construct any `m x n` grid of `'.'` and `'#'` that admits exactly one monotone path from `(0, 0)` to `(m - 1, n - 1)` using only right and down moves. Both dimensions are at most 25, so the grid is tiny; the trap is searching or simulating paths when the problem only asks for any valid construction — a fixed shape works for every `(m, n)` at once.

## Approach

Fill the whole grid with `'#'`, then carve an L: make the entire top row free and the entire last column free. Every free cell then lies on one of those two strips, and the two strips meet only at the corner `(0, n - 1)`.

```text
g = m rows of n '#'
g[0] = all '.'
for i in 0..m-1: g[i][n-1] = '.'
return g joined into strings
```

Correctness: a monotone path never moves left or up, so consider where it leaves the top row. Any cell `(i, j)` with `i >= 1` and `j <= n - 2` is `'#'`, so while the path is above the last column it cannot step down early — its first down move must happen at column `n - 1`. Once it descends, every cell below in that column is free and every cell to the right is out of bounds, so the rest of the path is forced straight down to `(m - 1, n - 1)`. Along the top row itself the path also cannot descend before the corner, so it is forced right to `(0, n - 1)` and then down. That is exactly one path, for every `m, n >= 2`. When `m = 1` or `n = 1` the construction degenerates to a single strip of `'.'`, and a strip admits only one monotone path between its ends.

## Complexity

- **Time:** `O(m n)` — filling the grid, which is also the output size.
- **Space:** `O(m n)` for the grid.

## Edge cases

- `m = 1` or `n = 1`: the grid is one row or column of `'.'`; exactly one path exists by monotonicity.
- `m = n = 1`: the single cell is both endpoints; the grid is `["."]`.
- `m = 1, n = 4`: the top-row fill already covers everything, giving `["...."]`.
- The example outputs in the problem may show a different L orientation; any grid with exactly one path is accepted, so the construction need not match them.
- Interior `'#'` cells never touch either strip except at the shared corner, so no accidental second route appears at any size.
