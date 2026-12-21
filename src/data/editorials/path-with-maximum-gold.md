In a mine grid (up to 15x15) each cell holds gold or zero, and you walk from any gold cell to any other, four directions, never revisiting a cell, never entering a zero, collecting each cell's gold once. The constraints say at most 25 cells contain gold. Greedy is the naive trap: always stepping to the richest neighbor can strand you away from a bigger region, because the walk is a single path, not a flood fill. A DP over cells also fails: the best continuation depends on which cells the path has already used.

## Approach

Explore every simple path with backtracking. Use the grid itself as the visited set: on entering a cell, save its gold, set it to 0, recurse into the four neighbors, then restore it. `dfs(i, j)` returns the best total gold of a walk that starts at `(i, j)` and uses only currently nonzero cells: it collects `v` and adds the best of the four recursive results (0 when a neighbor is out of bounds or zero). Try every cell as a start and take the overall maximum.

```text
dfs(i, j):
    if (i, j) outside grid or grid[i][j] == 0: return 0
    v = grid[i][j]
    grid[i][j] = 0
    best = 0
    for each neighbor (ni, nj) of (i, j):
        best = max(best, dfs(ni, nj))
    grid[i][j] = v
    return v + best

ans = 0
for every cell (i, j):
    ans = max(ans, dfs(i, j))
return ans
```

`dfs(i, j)` enumerates all walks that start at `(i, j)` without revisiting: after collecting `v`, the next cell is one of the four neighbors, and the recursion explores each choice; setting the cell to 0 makes revisits impossible within the current path, and restoring it makes sibling branches independent. By induction on the number of remaining gold cells, the returned maximum is exact. Taking the maximum over all starts covers the freedom to begin anywhere.

## Complexity

- **Time:** `O(m·n + 4·3^(G-1))`, where `G <= 25` is the number of gold cells - the first step has four choices and later steps at most three, since the previous cell is blocked, with depth bounded by `G`. The scan of all starts is `O(m·n)`.
- **Space:** `O(G)` recursion depth, with the grid reused in place.

## Edge cases

- No gold: every `dfs` returns 0.
- A single gold cell: the answer is its value.
- Zeros are walls, not just empty cells.
- Disconnected gold regions: trying every start covers them, and the answer is the best single region.
- One row or one column: fewer neighbors, same code.
- A path may stop anywhere - a cell whose neighbors are all blocked returns just its own value.
- All 25 gold cells in a line: the walk simply takes them all.
