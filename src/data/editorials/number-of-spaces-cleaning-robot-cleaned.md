The robot starts at the top-left cell facing right and repeats one rule forever: move forward while the way is clear, otherwise turn 90 degrees clockwise in place. We must count the cells it ever visits. Simulating step by step has no natural stopping point - the robot can cycle forever - and a hard step limit is the naive trap: too small and the cleaned set is still growing, too large and the simulation wastes time. The state space gives the real bound: the robot's future is fully determined by its cell and direction, so there are at most $4mn$ states, and a repeated state means the future repeats exactly.

## The key observation

Cleaning and movement separate. A cell is cleaned the first time it is entered and never again, so one flag per cell is enough. Movement is a deterministic walk on states `(cell, direction)`. Therefore the process runs until a state repeats, and a DFS that stops at already-seen states explores exactly the reachable part of that state graph.

## Approach

Treat the grid as passable (`0`) or blocked (`1`), and mark a cleaned cell by writing `-1`: still passable, no longer counted. `vis` holds triples `(i, j, k)` where `k` indexes right, down, left, up through `dirs = (0, 1, 0, -1, 0)`. From `(i, j, k)` look at the next cell; if it is inside the grid and not an obstacle, recurse there with the same direction, otherwise recurse on `(i, j, (k + 1) % 4)` - the turn happens in place.

```text
dirs = (0, 1, 0, -1, 0)          # dr, dc for right, down, left, up
vis = empty set
ans = 0

dfs(i, j, k):
    if (i, j, k) in vis: return
    vis.add((i, j, k))
    if room[i][j] == 0:
        ans += 1
        room[i][j] = -1          # cleaned, still passable
    x, y = i + dirs[k], j + dirs[k + 1]
    if 0 <= x < rows and 0 <= y < cols and room[x][y] != 1:
        dfs(x, y, k)             # keep heading
    else:
        dfs(i, j, (k + 1) % 4)    # turn clockwise in place

dfs(0, 0, 0)                     # top-left, facing right
return ans
```

Every call follows exactly one legal move of the robot, or the in-place turn when it is blocked, so each visited state is a real robot state. Conversely the transition is deterministic, the reachable set is closed under it, and the DFS branches on every transition. Pruning a repeated state is safe because from the same cell and direction the future is identical - the first visit already explored it. The count is exact because `room[i][j] == 0` holds exactly on the first entry: afterwards it is `-1`, so a revisit in another direction neither recounts it nor blocks it.

## Complexity

- **Time:** `O(mn)` - each of the at most $4mn$ states is expanded once, with constant work each.
- **Space:** `O(mn)` for `vis`, plus the recursion stack, whose depth is bounded by the number of states.

## Edge cases

- A 1x1 room: one cell cleaned, answer 1.
- Blocked immediately on the right: the robot turns without moving, possibly never leaving the start, answer 1.
- Fully open 3x3: the robot rings the border and stops with 8 cleaned - the center is never entered.
- Obstacles can split the room; cells in another region are never counted.
- The grid is mutated in place, so the reference consumes the caller's matrix.
