Find the longest path of strictly increasing values moving in four directions on a grid up to 200x200. The naive trap is a DFS from every cell without memoization: the same cell is re-explored along exponentially many partial paths. A second trap is a global visited set - paths are not a single traversal, and marking a cell visited globally would block other paths through it.

## Approach

Memoized DFS on cells. Define `f[i][j]` as the length of the longest increasing path starting at `(i, j)`. For each of the four neighbors with a strictly greater value, the best path through that neighbor has length `f[neighbor]`, so

`f[i][j] = 1 + max(f[neighbor])` over greater neighbors, or `1` if there are none.

Compute it recursively: if `f[i][j]` is already nonzero, return it; otherwise try the four in-bounds neighbors with larger values, take the max, add one, store it. The answer is the maximum `f` over all cells - every increasing path has a starting cell, so no path is missed.

```text
dfs(i, j):
    if f[i][j] != 0: return f[i][j]
    best = 0
    for each in-bounds neighbor (x, y) of (i, j):
        if matrix[x][y] > matrix[i][j]:
            best = max(best, dfs(x, y))
    f[i][j] = best + 1
    return f[i][j]

return max(dfs(i, j) for all cells)
```

Along any increasing path values strictly increase, so the move relation is acyclic - a cell can never reach itself. Therefore `f` is well defined by the recurrence, and memoization returns the same value for repeated visits. Induction on the value order (or on path length) shows `f[i][j]` equals the longest increasing path starting there: any such path begins with a greater neighbor and then a path from it, and conversely any greater neighbor's best path extends to a valid path from `(i, j)`. The maximum over all starts is the global answer.

## Complexity

- **Time:** `O(mn)` - each cell is computed once and each computation examines four neighbors.
- **Space:** `O(mn)` for the memo table, plus `O(mn)` worst-case recursion depth for the stack (a snake-like increasing grid).

## Edge cases

- `1 x 1` matrix: `f` is `1`.
- All equal values: no neighbor is strictly greater, every `f` is `1`.
- Plateau: equal-valued neighbors are not traversable, exactly as the strict inequality requires.
- Strictly decreasing grid: paths still exist, running from the bottom-right corner back up to the top-left with length `m + n - 1`, and starting the DFS at every cell covers them.
- Large values (up to `2^31 - 1`): only comparisons are used, so there is no arithmetic overflow.
- Deep recursion: on a 40000-cell increasing snake, use an iterative topological order (process cells by increasing value) if the language's stack is small.
