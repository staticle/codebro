You may walk from `(0,0)` to `(m-1,n-1)` through `1`s, moving only right or down, and may flip at most one cell (endpoints excluded) from `1` to `0` or `0` to `1`. Decide whether the matrix can be made disconnected. With up to `10^5` cells, the naive approach - try each cell, rerun a path search - is `O((mn)^2)` and too slow; flipping `0` to `1` never helps disconnect, so only `1` cells matter.

## The key observation

Disconnecting with one flip means finding a cell that every path must pass through - an internal cut vertex. Equivalently, it asks whether there are two paths from start to end that share no cell except the endpoints. Two depth-first searches answer that: find one path, remove it (mark its cells blocked), then see whether a second path still exists. If it does, no single flip can cut both. If it does not, some single cell must be a cut.

## Approach

- `dfs(i, j)`: reject out-of-bounds or `0` cells; set `grid[i][j] = 0` (visited and blocked); return true at the destination; otherwise recurse down or right.
- Run `a = dfs(0, 0)`.
- Restore both endpoints to `1`.
- Run `b = dfs(0, 0)` on the mutated grid.
- Return `not (a and b)`.

```text
dfs(i, j):
    if i >= m or j >= n or grid[i][j] == 0:
        return false
    grid[i][j] = 0
    if (i, j) == (m - 1, n - 1):
        return true
    return dfs(i + 1, j) or dfs(i, j + 1)

a = dfs(0, 0)
grid[0][0] = grid[m - 1][n - 1] = 1
b = dfs(0, 0)
return !(a && b)
```

Each search only enters cells that no earlier search touched, since it blocks every cell it visits, including dead ends. So if both searches succeed, they yield two paths that are internally vertex-disjoint. Flipping one cell removes at most one internal vertex, so the other path survives and the matrix cannot be disconnected: the answer is false. If the first search fails, there is no path at all and the answer is true. If the first succeeds and the second fails, then after deleting the first path's internal cells no path remains; by Menger's theorem, a graph with a path but no two internally disjoint paths has an internal vertex cut of size one, so flipping that single cell disconnects: the answer is true. Mutating the grid is safe because the endpoints are restored before the second search.

## Complexity

- **Time:** `O(m n)` - each cell is visited at most once per search, and there are two searches.
- **Space:** `O(m + n)` recursion depth (every call moves right or down), plus the in-place grid mutation.

## Edge cases

- No path initially: the first search fails, answer `true` (already disconnected).
- `1 x 1` grid: start equals end; both searches succeed, answer `false`, since no non-endpoint cell exists.
- Single row or column: there is exactly one route, so the answer is `true` whether or not a zero already blocks it.
- `2 x 2` all ones: two disjoint paths (right-down and down-right), answer `false`.
- A fixed bottleneck cell: the second search fails, answer `true`.
- Endpoints are never flipped, and the code restores them explicitly.
