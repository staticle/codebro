The grid holds `0` for land and `1` for water. An island is a maximal 4-connected group of land, and it is closed when it is entirely surrounded by water. We need to count the closed ones. With both dimensions up to 100, an $O(mn)$ flood fill is the intended shape. The naive traps are counting every island, testing only the cell where a flood fill started instead of the whole component, or requiring an island to contain no water at all - the third example shows an island that encloses a water cell and is still closed.

## The key observation

An island is closed exactly when none of its cells lies on the grid's boundary. If some cell touches the boundary, the outside world is directly adjacent, so the island is not surrounded. If no cell touches it, every 4-neighbor of the component is either part of the component or water - a land neighbor would have been absorbed - and all those neighbors are inside the grid, so the component is fully surrounded by water.

## Approach

Scan every cell. When a `0` is found, run a DFS that:

1. Records `res = 1` if the cell is strictly inside the grid (`0 < i < m-1` and `0 < j < n-1`), else `0`.
2. Marks the cell visited by writing `1` over it.
3. For each in-bounds 4-neighbor holding `0`, recurses and ANDs the result into `res`.
4. Returns `res`.

Add the return value to the answer. Each component is entered exactly once, from its first unvisited cell.

```text
dfs(i, j):
    res = (0 < i < m-1 and 0 < j < n-1) ? 1 : 0
    grid[i][j] = 1
    for each neighbor (x, y) of (i, j):
        if in bounds and grid[x][y] == 0:
            res &= dfs(x, y)
    return res

answer = sum over all cells:
    grid[i][j] == 0 and dfs(i, j)
```

By induction over the traversal, `res` is the AND of the interior flags of exactly the cells in the component: the seed contributes its flag, and each recursive call contributes the AND for the sub-component reachable through one neighbor, with the visited marking preventing double counting. The result is 1 precisely when every cell of the island is interior, which is precisely when the island is closed. Summing over seeds counts each island once because later cells of a component are already marked water.

## Complexity

- **Time:** $O(mn)$ - every cell is visited at most once and each visit checks four neighbors.
- **Space:** $O(mn)$ worst-case recursion depth; the grid itself is reused as the visited set, so no extra table is allocated.

## Edge cases

- A single row or column: every cell is on the boundary, so the answer is 0.
- All water: no DFS is started.
- All land: one big component touching the border, not closed, answer 0.
- Nested rings: the outer ring and the inner cell are separate components and can both be closed, as the third example shows.
- Enclosed water holes: they are not part of the island and do not disqualify it.
- Two land groups touching only diagonally: they are separate islands, since only 4-connectivity counts.
