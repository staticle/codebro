Count monotone paths from the top-left to the bottom-right of a grid, moving only right or down, avoiding obstacle cells. Two things matter: obstacles are cells marked `1` (including possibly the start or the goal), and the count can reach `2 * 10^9`, so the result must be accumulated as a number, not enumerated. The naive trap is plain recursion: every path is a distinct branch and the tree has `2^(m+n)` nodes, most of them recomputing the same cell. Enumerating paths would be exponential; the grid has at most 100x100 cells.

## Approach

The reference uses memoized depth-first search from `(0, 0)`, which is the natural top-down form of the recurrence:

- `dfs(i, j)` counts paths from cell `(i, j)` to the goal.
- If `(i, j)` is outside the grid or is an obstacle, there are no paths: return `0`.
- If `(i, j)` is the goal, a path has been completed: return `1`.
- Otherwise the robot's next move is either down or right, and the choices are disjoint (no path is counted twice), so return `dfs(i+1, j) + dfs(i, j+1)`.

The `@cache` decorator stores each result by `(i, j)`, so each cell is evaluated once no matter how many paths lead to it.

```text
m, n = number of rows, number of columns
memo = {}

function dfs(i, j):
    if i >= m or j >= n or grid[i][j] == 1:
        return 0
    if i == m-1 and j == n-1:
        return 1
    if (i, j) in memo:
        return memo[(i, j)]
    memo[(i, j)] = dfs(i+1, j) + dfs(i, j+1)
    return memo[(i, j)]

return dfs(0, 0)
```

An iterative equivalent fills a table from the goal backwards, adding the down and right neighbours and zeroing obstacle cells; the memoized recursion computes the same table lazily.

Invariant: `dfs(i, j)` returns exactly the number of obstacle-free monotone paths from `(i, j)` to the goal. Base cases are immediate: an obstacle or out-of-bounds cell extends to no path, and the goal itself is one empty suffix. For any other cell, every path must first move down or right, and the two sets of suffixes are disjoint, so summing the recursive results counts each path exactly once. Memoization only reuses values already proven equal to that count, so it cannot change the result - it only avoids recomputation. Starting at `(0, 0)` therefore returns the total.

## Complexity

- **Time:** `O(m * n)` - at most one evaluation per cell, each doing constant work.
- **Space:** `O(m * n)` for the memo table, plus `O(m + n)` recursion depth.

## Edge cases

- Start is an obstacle: returns `0`.
- Goal is an obstacle: the goal check is never reached through it, returns `0`.
- `1 x 1` free grid: returns `1`.
- Single row or column: any obstacle blocks everything after it, so the result is `0` past that point, `1` otherwise.
- No obstacles: the answer is the binomial $\binom{m+n-2}{m-1}$.
- Obstacles that do not lie on any monotone route: the count is unchanged.
