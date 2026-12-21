A square board holds the start `'S'` at the bottom-right, the end `'E'` at the top-left, digit cells worth their value, and `'X'` obstacles. Moving up, left or up-left, find the maximum score collectible from `S` to `E` and the number of paths achieving it, modulo `10^9 + 7`. The naive traps are DFS enumeration of all paths (exponential), a score-only DP that forgets to count paths, and a path count that ignores obstacles or the score ordering.

## Approach

- Let `f[i][j]` be the best score reaching `(i, j)` from `S`, and `g[i][j]` the number of paths attaining it; initialize everything to `-1` and `0`, with `f[n-1][n-1] = 0` and `g[n-1][n-1] = 1`.
- Fill the table from bottom-right toward top-left: for each cell, look at its three neighbors toward `S` - `(i+1, j)`, `(i, j+1)` and `(i+1, j+1)` - skipping out-of-bounds ones, unreachable ones, and cells that are `'X'` or `'S'`.
- For each reachable neighbor, if its score is higher than the current best, adopt its score and copy its count; if equal, add its count.
- After merging, if the cell is reachable and holds a digit, add the digit to `f[i][j]`.
- Return `[f[0][0], g[0][0]]`, or `[0, 0]` if the end is unreachable.

```text
f = -1; g = 0; f[n-1][n-1] = 0; g[n-1][n-1] = 1
for i from n-1 down to 0:
    for j from n-1 down to 0:
        for (x, y) in [(i+1,j), (i,j+1), (i+1,j+1)]:
            if in bounds and f[x][y] >= 0 and board[i][j] not in "XS":
                if f[x][y] > f[i][j]: f[i][j], g[i][j] = f[x][y], g[x][y]
                elif f[x][y] == f[i][j]: g[i][j] += g[x][y]
        if f[i][j] >= 0 and board[i][j] is a digit:
            f[i][j] += digit
return [0, 0] if f[0][0] < 0 else [f[0][0], g[0][0] mod MOD]
```

The order is a topological order of the DAG: every move goes up, left or up-left, so all successors of a cell are processed before it. Thus when `(i, j)` merges its neighbors, their `f` and `g` are final. By induction, `f[i][j]` is the maximum over paths from `S` to `(i, j)` and `g[i][j]` counts exactly the paths achieving it; equal-score additions preserve the count, and a strictly better neighbor discards the worse paths. Adding the cell's digit after merging is correct because every path through the cell collects it exactly once, and digits on the path before reaching `(i, j)` were already added. Obstacles and `S` never propagate because they are skipped, and `E` has no digit.

## Complexity

- **Time:** `O(n^2)` - each cell inspects three neighbors.
- **Space:** `O(n^2)` for the two tables.

## Edge cases

- No path: return `[0, 0]`, as when a row of `X` separates the corners.
- `E` adjacent to `S`: one path, score `0`, so `[0, 1]`.
- Multiple optimal paths with the same score: counts are summed, as in the second example.
- Path counts can overflow; take them modulo `10^9 + 7`.
- `'X'` cells must be excluded even when a neighbor is reachable.
- The board is at least `2 x 2`.
