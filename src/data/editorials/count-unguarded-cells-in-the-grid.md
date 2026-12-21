Given an `m x n` grid with guards and walls, count the empty cells that no guard can see along a row or column, where walls and other guards block the view. The grid has at most 10^5 cells, but `m` or `n` alone can be 10^5, so a dense array is fine while per-cell scanning is not: for each empty cell walking four directions costs `O(m n (m + n))` in an open grid, the naive trap. The right direction is to shoot rays out of each guard once and mark what they hit.

## Approach

Build a grid `g` of zeros, then write `2` at every guard and every wall. Both kinds of cell block sight, so they share one marker.

For each guard, walk in each of the four cardinal directions:

- Keep a cursor `(x, y)` starting at the guard.
- Look at the next cell `(x + a, y + b)`; stop if it is out of bounds or `g >= 2`.
- Otherwise move the cursor there and set it to `1` (guarded), and continue.

The loop condition `g[x + a][y + b] < 2` is doing two jobs: it stops at walls and guards (the only cells with value `2`) while allowing the ray to pass through cells already marked `1` by another guard, which is correct because being seen by one guard does not block another. Finally count the cells still equal to `0`.

```text
g = m x n grid of 0
for (i, j) in guards: g[i][j] = 2
for (i, j) in walls:  g[i][j] = 2
for (i, j) in guards:
    for (a, b) in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        x, y = i, j
        while 0 <= x + a < m and 0 <= y + b < n and g[x + a][y + b] < 2:
            x, y = x + a, y + b
            g[x][y] = 1
return number of cells equal to 0
```

A cell ends at `1` exactly when some guard sees it. If a guard sees it, the straight segment between them contains no wall and no guard, so that guard's ray reaches it and marks it. Conversely a cell is marked only while walking a ray that started at a guard and stopped before anything blocking, so that guard sees it. Guards and walls stay `2` and are never counted, and cells left at `0` are precisely the empty, unguarded ones.

## Complexity

- **Time:** `O(m n + guards + walls)`. Along one row or column the rays in a given direction cover disjoint stretches, because a guard stops the ray, so each cell is visited a constant number of times per direction.
- **Space:** `O(m n)` for the grid.

## Edge cases

- A guard next to a wall: the ray in that direction stops immediately.
- Two guards facing each other: each ray stops on the other guard, and neither guard is counted as an empty cell.
- A guard in a corner: two directions start out of bounds and are skipped.
- One row or one column (`m = 1` or `n = 1`): the bounds checks handle it without special cases.
- Every cell occupied by guards or walls: the count is `0`.
- A cell behind a wall but visible from another side: it is still marked by the ray that can see it.
