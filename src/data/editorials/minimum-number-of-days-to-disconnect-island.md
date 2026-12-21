A binary grid is connected when it contains exactly one 4-connected island of ones; zero islands is disconnected too. Each day one land cell may be turned to water. Return the minimum number of days needed to disconnect the grid. The answer is always 0, 1 or 2, so the trap is searching over subsets of removals instead of proving that small bound. The reference counts islands with DFS and tries single removals.

## Approach

- `count(grid)`: scan for an unvisited `1`, run a DFS marking its whole component (say with `2`), increment the count, then restore all marked cells to `1`.
- If `count(grid) != 1`, return `0`: the grid is already disconnected.
- For each land cell, set it to `0`, recount, and return `1` if the count is no longer `1`; restore the cell otherwise.
- Return `2`.

```text
count(grid):
    total = 0
    for each cell (i, j):
        if grid[i][j] == 1:
            dfs(i, j)   // marks the whole island as 2
            total += 1
    restore every 2 back to 1
    return total

if count(grid) != 1: return 0
for each land cell (i, j):
    grid[i][j] = 0
    if count(grid) != 1: return 1
    grid[i][j] = 1
return 2
```

The first step is exact: zero days only work if the grid is already disconnected. If a single removal works, one day is exact because zero was ruled out. Two days always suffice: take the land cell with the smallest row and, among those, the smallest column. Nothing is above it and nothing in its row is to its left, so its only possible land neighbors are right and down - at most two cells. Removing those neighbors isolates it and leaves at least two components. If it had at most one neighbor, removing that neighbor (or the cell itself when it has none) would already disconnect the grid, and the previous loop would have returned `1`. Hence when the search reaches the final return, two removals are both necessary and sufficient.

## Complexity

- **Time:** `O((mn)^2)` - up to `mn` single-removal trials, each recounting with an `O(mn)` DFS.
- **Space:** `O(mn)` for the DFS stack (the grid is reused for marking).

## Edge cases

- All water: zero islands, so `0` days.
- A single land cell: removing it leaves zero islands, so `1` day.
- `[[1,1]]`: removing either cell leaves one island, so `2` days.
- A solid block: a corner cell has two neighbors, so `2` days.
- Already two islands: `0` days.
