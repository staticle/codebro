A grid contains one start (`1`), one end (`2`), walkable empty cells (`0`) and obstacles (`-1`). Count 4-directional walks from start to end that step on every non-obstacle cell exactly once. The grid has at most 20 cells, which is the hint: the state of the search is not just the position but the set of cells already visited, so any position-only BFS or DP is the trap - it merges walks with different visited sets. The second trap is counting walks that reach the end early without covering everything.

## The key observation

With at most 20 non-obstacle cells, enumerating simple paths by backtracking is small enough. Carry a visited set and the number of steps taken; a walk that arrives at the end is valid exactly when the step count accounts for all remaining cells.

## Approach

1. Find the start cell and count the empty cells `cnt`.
2. Initialize `vis = {start}` and call `dfs(i, j, 0)`, where `k` is the number of steps taken.
3. If the current cell is the end: return `1` iff `k == cnt + 1` - the zeros plus the end have all been visited after the start - else `0`.
4. Otherwise, for each in-bounds 4-neighbor that is unvisited and not an obstacle: add it to `vis`, recurse with `k + 1`, then remove it.
5. Return the sum.

```text
find start; cnt = number of 0 cells
vis = {start}
dfs(i, j, k):
    if grid[i][j] == 2: return int(k == cnt + 1)
    total = 0
    for each 4-neighbor (x, y):
        if in bounds and (x, y) not in vis and grid[x][y] != -1:
            vis.add((x, y))
            total += dfs(x, y, k + 1)
            vis.remove((x, y))
    return total
return dfs(start.i, start.j, 0)
```

The visited set is exactly the set of cells on the current walk, so no cell is used twice. Removing a cell after the recursion restores the state for sibling branches, so the DFS enumerates every simple walk from the start exactly once. At the end cell the walk is counted iff `k` equals the number of non-start cells - `cnt` zeros plus the end - meaning it covered all of them. Walks that reach the end early, or that never reach it, contribute nothing.

## Complexity

- **Time:** exponential in the number of cells; a loose bound is `O(4^(m n))`, closer to `O(3^(m n))` since each step has at most three unvisited continuations - fine for `m * n <= 20`.
- **Space:** `O(m n)` for the visited set and recursion stack.

## Edge cases

- End adjacent to start but zeros elsewhere: `0`, since the walk ends too early.
- No zeros at all: `1` if start and end are adjacent, otherwise `0`.
- End walled off by obstacles: `0`.
- `[[0,1],[2,0]]`: the end is reachable but a zero is left behind, so `0`.
- A single row or column: neighbor bounds handle it.
- Start and end in corners: nothing special, the step count is the only gate.
