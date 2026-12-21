Given an $n \times n$ binary grid, find the shortest path from the top-left to the bottom-right cell where every visited cell is `0` and consecutive cells are 8-directionally adjacent, then return its length in cells (not moves), or `-1`. Three traps: using DFS, which finds some path but not the shortest; exploring only 4 directions; and counting steps instead of cells, which is off by one. A blocked start or end must also be rejected.

## Approach

Run a breadth-first search from `(0, 0)`:

1. If `grid[0][0] == 1`, return `-1`.
2. Mark the start visited by setting it to `1` and put it in a queue; set `ans = 1` because the start cell counts.
3. Process the queue level by level. For each cell, if it is the bottom-right corner, return `ans`.
4. Push every in-bounds 8-neighbour equal to `0`, marking it `1` when pushed so it is enqueued at most once.
5. After a level, increment `ans`. If the queue empties, return `-1`.

Marking cells on enqueue rather than dequeue is what keeps the queue free of duplicates.

```text
if grid[0][0] == 1: return -1
n = grid.length
grid[0][0] = 1
queue = [(0, 0)]
ans = 1
while queue not empty:
    for each (i, j) in the current level:
        if i == n-1 and j == n-1: return ans
        for x in i-1..i+1:
            for y in j-1..j+1:
                if 0 <= x,y < n and grid[x][y] == 0:
                    grid[x][y] = 1
                    queue.push((x, y))
    ans += 1
return -1
```

BFS on an unweighted graph expands cells in nondecreasing distance, so every cell processed at level `ans` has a shortest path of exactly `ans` cells; the invariant holds by induction because each neighbour is one cell longer and is only discovered from a shortest prefix. The first time the target is processed, its distance is therefore minimal. Marking on enqueue means each cell is discovered through a shortest path before any longer one, and blocked cells are never enqueued, so the search explores exactly the reachable clear cells.

## Complexity

- **Time:** $O(n^2)$ - each cell is enqueued at most once and has at most 8 neighbours.
- **Space:** $O(n^2)$ for the queue in the worst case; the grid itself is reused as the visited set.

## Edge cases

- `[[0]]`: start equals end, answer `1`.
- `[[1]]`: blocked start, `-1`.
- Blocked destination: unreachable, `-1`.
- A single row or column: only 4 of the 8 directions stay in bounds.
- Diagonal moves can shorten the path, so a 4-directional search would overestimate.
- Cells already marked `1` must not be revisited.
