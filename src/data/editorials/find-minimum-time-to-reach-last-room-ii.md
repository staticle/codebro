This is the same dungeon walk with one twist: moves alternate in cost - one second for the first move, two for the next, one again, and so on. `moveTime[i][j]` is the time when you may *start* moving into room `(i, j)`, and the grid can now be `750 x 750`. The trap is to put the number of moves taken into the state: that doubles the graph for nothing, because the alternation is already encoded by the position.

## The key observation

Every path from `(0, 0)` to `(i, j)` takes a number of steps whose parity is exactly `(i + j) % 2` - each step flips the checkerboard colour. If the first move costs one second, the cost of the move *leaving* `(i, j)` is `1` when `i + j` is even and `2` when it is odd. So the step count is a function of the cell, and Dijkstra needs no extra dimension.

## Approach

This is the first version of the problem with the relaxation changed to

`t = max(moveTime[x][y], dist[i][j]) + (i + j) % 2 + 1`

where `dist[i][j]` is the earliest arrival and `(i + j) % 2 + 1` is the duration of the move out of `(i, j)`. Initialize `dist[0][0] = 0`, push `(0, 0, 0)`, skip stale heap entries, and return when `(n-1, m-1)` is popped.

```text
dist = infinity, n x m
dist[0][0] = 0
pq = min-heap containing (0, 0, 0)

while pq is not empty:
    d, i, j = pq.pop()
    if (i, j) == (n-1, m-1): return d
    if d > dist[i][j]: continue
    for (x, y) in the four neighbours of (i, j):
        t = max(moveTime[x][y], d) + (i + j) % 2 + 1
        if t < dist[x][y]:
            dist[x][y] = t
            pq.push((t, x, y))
```

Because the move cost depends only on the cell you leave, the dungeon is an ordinary weighted graph with positive weights, and arrival time is monotone in departure time. Dijkstra's invariant therefore holds: the first time a cell is popped it has its final earliest arrival. The parity argument guarantees that a path arriving at `(i, j)` with the other step parity cannot exist, so nothing is missed by not tracking the count.

## Complexity

- **Time:** `O(n m log(n m))` - up to 562,500 cells, each settled once.
- **Space:** `O(n m)` for the distance grid and heap.

## Edge cases

- Start: `(0 + 0) % 2 + 1 = 1`, so the first move costs one second.
- Opening time larger than arrival: you wait, then pay the move cost.
- All `moveTime` zero: a staircase of alternating 1s and 2s.
- Very large `moveTime`: use 64-bit distances.
- `2 x 2` grid: exactly two moves, costing 1 then 2.
