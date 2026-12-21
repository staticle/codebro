You stand at `(0, 0)`; fire starts at some cells and spreads one step per minute; walls block both. Each minute you move one step, then fire spreads. Return the largest number of minutes you may wait before moving and still reach the bottom-right safehouse, `-1` if even moving immediately fails, and `10^9` if you can wait arbitrarily long. The grid has at most 2 * 10^4 cells, so simulating a candidate wait is cheap, but the wait can be as large as the number of cells - trying every wait is the naive trap. The key is that the predicate is monotone, so binary search applies.

## The key observation

If you can survive a wait of `t`, you can survive any shorter wait `t'`: stand still for the extra `t - t'` minutes - fire spreads the same way whether or not you move - then follow the `t` strategy. Feasible waits therefore form a prefix and binary search applies. A wait of `m * n` lets fire burn everything it can reach, so success there means the answer is unbounded and `10^9` is returned.

## Approach

Binary search `t` in `[-1, m * n]` (inclusive, `-1` meaning even an immediate start fails). Each check simulates:

- Reset a `fire` grid, enqueue every initial fire cell and mark it.
- Spread fire `t` times, one BFS layer per minute. If the start cell is on fire, the wait is impossible.
- BFS you from `(0, 0)` one layer per minute. Skip a popped cell that is on fire. Move to in-bounds, unvisited, non-fire grass neighbors; if a neighbor is the safehouse, return success immediately - arriving as fire spreads there next minute still counts - otherwise mark it visited and enqueue it.
- After your layer is processed, spread fire one more step, so fire moves after you in every minute.

```text
check(t):
    reset fire, enqueue all fire cells
    spread fire t times
    if fire[0][0]: return false
    q = [(0, 0)], visited[0][0] = true
    while q not empty:
        for each cell in the current layer:
            (i, j) = pop
            if fire[i][j]: continue
            for neighbor (x, y):
                if in bounds, unvisited, not fire, grass:
                    if (x, y) == safehouse: return true
                    visited[x][y] = true
                    q.push((x, y))
        spread fire one step
    return false

l, r = -1, m * n
while l < r:
    mid = (l + r + 1) // 2
    if check(mid): l = mid
    else: r = mid - 1
return 10^9 if l == m * n else l
```

`check(t)` mirrors the rules: fire has had `t` spreads before you move, and in every subsequent minute you move first and fire spreads second. The BFS only ever holds cells that are safe when reached, so it finds a path iff one exists under those timings, and the early return on the safehouse implements the rule that fire arriving right after you is harmless. Binary search on a monotone predicate then yields the largest feasible `t`.

## Complexity

- **Time:** `O(m n log(m n))` - each check is `O(m n)` and the search has `O(log(m n))` rounds.
- **Space:** `O(m n)` for the fire and visited grids and the queues.

## Edge cases

- Walls seal the fire away: every wait succeeds, so the answer is `10^9`.
- No path to the safehouse at all: `-1`.
- Start cell already on fire: `-1`.
- Fire reaches the safehouse at the same minute you do: still a success.
- The answer can be `0`: moving immediately works but waiting one minute does not.
