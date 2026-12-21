Two $m \times n$ binary grids describe land and water. An island is a 4-connected group of land cells, and an island of `grid2` is a sub-island when some island of `grid1` contains all of its cells. With up to $500 \times 500$ cells, the naive trap is to enumerate islands in both grids and compare them by shape, size or bounding box - but containment is not a shape-matching problem at all.

## The key observation

A `grid2` island is connected. If every one of its cells is land in `grid1`, then all those cells lie in one `grid1` island, because they are connected to each other through cells that are themselves land in `grid1`. Conversely, if a single cell of the island is water in `grid1`, no `grid1` island can contain it. So the whole test collapses to: is every cell of this `grid2` island also land in `grid1`?

## Approach

Flood-fill `grid2`. `dfs(i, j)` starts with `ok = grid1[i][j]`, marks the cell visited by setting `grid2[i][j] = 0`, and for every 4-neighbour that is still land in `grid2`, ANDs in the recursive result. Summing `dfs` over every land cell of `grid2` counts each island once, adding 1 only when all its cells were land in `grid1`.

```text
dfs(i, j):
    ok = grid1[i][j]
    grid2[i][j] = 0
    for (x, y) in 4-neighbours of (i, j):
        if inside(x, y) and grid2[x][y] == 1:
            ok = ok and dfs(x, y)
    return ok

count = 0
for each (i, j) with grid2[i][j] == 1:
    count += dfs(i, j)
return count
```

Invariant: `dfs(i, j)` visits exactly the unvisited island containing $(i, j)$, clears it, and returns 1 iff every cell of that island is land in `grid1`. The base cell contributes `grid1[i][j]`, each recursive call contributes the same property for its part, and the AND over all of them is the property for the whole island. Mutating `grid2` doubles as the visited set, so no cell is processed twice.

## Complexity

- **Time:** $O(mn)$ - every cell is visited at most once.
- **Space:** $O(mn)$ worst case for the recursion stack (in-place marking means no separate visited array).

## Edge cases

- `grid2` all water: the loop never calls `dfs`, answer 0.
- A one-cell island: counted iff that cell is land in `grid1`.
- An island of `grid2` straddling two `grid1` islands: some cell between them is water in `grid1`, so the AND fails.
- Everything land in both grids: one island, answer 1.
- Deep snake-like islands can reach $250{,}000$ recursion levels; an explicit stack is the robust variant when the language has a recursion limit.
- The grids are guaranteed to have the same dimensions.
