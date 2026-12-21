A 500×500 binary grid, and we count the land (`1`) cells from which no sequence of 4-directional moves can leave the grid. The naive trap is deciding per cell by inspecting its neighbors, or running a boundary search from every land cell: being enclosed is a property of the whole connected component - one corridor to the edge frees every cell in it - so local reasoning is wrong, and per-cell searches degrade to `O((mn)^2)`.

## The key observation

A land cell can walk off the grid exactly when its 4-connected component contains a boundary cell. So instead of testing components from the inside, erase from the outside: flood-fill every land cell reachable from the boundary, and whatever land is left is enclosed.

## Approach

- For every boundary cell - top and bottom rows, left and right columns - if it is land, run `dfs` from it.
- `dfs(i, j)` marks `grid[i][j] = 0`, then recurses into each in-bounds neighbor that is land.
- After all boundary fills, sum the remaining cells; that sum is the number of enclaves.

```text
dfs(i, j):
    grid[i][j] = 0
    for each neighbor (x, y) of (i, j):
        if (x, y) is inside the grid and grid[x][y] == 1:
            dfs(x, y)

for each boundary cell (i, j):
    if grid[i][j] == 1:
        dfs(i, j)

return sum of all remaining grid cells
```

Every fill starts at a boundary land cell and only moves land-to-land, so everything it erases is connected to the boundary and therefore not an enclave. Conversely, if a land cell is connected to a boundary cell, the fill started at that boundary cell reaches it, by induction along the connecting path. After the fills, the remaining 1s are exactly the land cells whose components never touch the boundary - the enclaves - and the final sum counts precisely those.

## Complexity

- **Time:** `O(mn)` - each cell is visited at most once, since filled cells become 0.
- **Space:** `O(mn)` for the recursion stack in the worst case (one deep snake of land).

## Edge cases

- No land: returns 0.
- Every land cell connected to the boundary: returns 0.
- 1×1 grid: the only cell is on the boundary, so 0.
- A single row or column: every cell is a boundary cell, so 0.
- An interior lake of sea inside a land ring: the lake is not land and is not counted.
- An island inside an interior lake: counted, since its component never reaches the grid boundary.
- A 500×500 all-land grid can recurse `mn` deep; use an explicit stack if the language's call stack is small.
