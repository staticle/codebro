The grid is `m x n` with distinct values, and from a cell in row `r` you may jump to any column of row `r + 1`, paying `moveCost[grid[r][c]][next]`; the path cost is the sum of visited cell values plus every move cost. There are up to $n^{m-1}$ paths - astronomically many - so enumeration is hopeless. What saves us is that the future depends only on which column of the current row you are in, not on how you got there: move costs are indexed by the source cell's value, and costs are additive.

## Approach

Row-by-row dynamic programming. Let `f[c]` be the minimum cost of a path that starts anywhere in the first row and ends at column `c` of the current row. For row 0, `f[c] = grid[0][c]`. To extend to the next row, each target column `c` can be reached from any column `p` of the previous row, paying `moveCost[grid[r-1][p]][c]` plus the value `grid[r][c]` of the new cell:

`g[c] = min over p of (f[p] + moveCost[grid[r-1][p]][c]) + grid[r][c]`.

After the last row, the answer is `min(f)`, since the path may end anywhere.

```text
m, n = dimensions of grid
f[c] = grid[0][c] for c = 0 .. n-1
for r = 1 .. m-1:
    g[c] = INF for c = 0 .. n-1
    for c = 0 .. n-1:
        for p = 0 .. n-1:
            g[c] = min(g[c], f[p] + moveCost[grid[r-1][p]][c] + grid[r][c])
    f = g
return min(f)
```

Induction on the row index: `f` is exact for row 0 because a path ending there is just the cell. Assume it is exact for row `r-1`. Every path ending at `(r, c)` has a last move from some `(r-1, p)`, and its cost is the cost of a path to `(r-1, p)` plus that move cost plus `grid[r][c]`; replacing the prefix by the optimal one can only lower it, so the minimum over `p` is exact. Taking the minimum over the last row covers the free choice of endpoint.

## Complexity

- **Time:** $O(m n^2)$ - there are $n$ transitions into each of the $m n$ cells.
- **Space:** $O(n)$ with two rolling rows.

## Edge cases

- `n = 1`: the only path runs straight down, but the move costs still apply.
- Multiple optimal paths: the `min` handles ties.
- The last row's outgoing move costs never matter; they are never looked up.
- `moveCost` is indexed by the cell value, not by coordinates - the distinct-value guarantee makes that unambiguous.
- The sentinel `INF` must exceed any real cost (at most $50 \times 2499$ in cell values plus $49 \times 100$ in move costs), so `1 << 30` is safe.
