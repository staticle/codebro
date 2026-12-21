Given a binary grid, return the area of the largest 4-directionally connected group of `1`s, or `0` if there is no land. The constraint that matters is connectivity: only horizontal and vertical neighbors join an island, so two blocks touching at a corner are separate. The naive trap is counting diagonals, or forgetting to mark cells as visited, which double-counts land and can blow the recursion up.

## Approach

The reference solution is a flood fill that returns the size of the component it consumes.

1. For every cell, call `dfs(i, j)` and keep the maximum result. Water contributes `0`, so the same call handles empty regions.
2. `dfs(i, j)` returns `0` immediately if the cell is water.
3. Otherwise it marks the cell as water (visited), starts the area at `1`, and adds the result of `dfs` on each of the four in-bounds neighbors.
4. The returned sum is the exact size of the island containing the starting cell.

```text
best = 0
for i in 0..m-1:
    for j in 0..n-1:
        best = max(best, dfs(i, j))
return best

dfs(i, j):
    if grid[i][j] == 0: return 0
    grid[i][j] = 0
    area = 1
    for each 4-directional neighbor (x, y):
        if (x, y) in bounds:
            area += dfs(x, y)
    return area
```

By induction on the island's cells, `dfs` visits every cell reachable from `(i, j)` through land exactly once - each cell is cleared before its neighbors are explored, so no cell is entered twice - and adds one per visited cell. Thus its return value is the island's area. Every island is fully consumed the first time any of its cells is reached, so the outer maximum sees each island exactly once, and water calls only add zeros. Mutating the grid is a safe visited marker because the input is not needed afterwards.

## Complexity

- **Time:** $O(m \cdot n)$ - each cell is inspected once and, if land, recursed into once.
- **Space:** $O(m \cdot n)$ in the worst case for the recursion stack (a snake-shaped island); the grid is modified in place.

## Edge cases

- All water: every call returns `0` and the answer is `0`.
- All land: one island of area `m * n`.
- A single row or column: bounds checks reduce the neighbors correctly.
- Diagonal-only touching blocks are counted as separate islands.
- Many tiny islands: the maximum is `1` as long as some land exists.
