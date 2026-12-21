You start in the top-left room of an `n x m` dungeon at time `0`. Moving to an adjacent room takes exactly one second, but a room `(i, j)` cannot be entered before `moveTime[i][j]` - if you arrive early, you wait. Return the earliest time to reach `(n-1, m-1)`. Both dimensions are at most 50, yet opening times go up to `10^9`, so the trap is plain BFS or a left-to-right DP: waiting makes the locally cheapest move unreliable, and a room reached later can still unlock a faster route.

## Approach

Run Dijkstra with `dist[i][j]` as the earliest arrival time at `(i, j)`. The start is special: `dist[0][0] = 0` even if `moveTime[0][0] > 0`, because you begin there. From `(i, j)`, moving to an in-bounds neighbour `(x, y)` arrives at

`t = max(moveTime[x][y], dist[i][j]) + 1`

where the `max` is the waiting and the `+1` is the move itself. If `t` improves `dist[x][y]`, push `(t, x, y)` into a min-heap. Pop the smallest entry, discard it if it is stale (`d > dist[i][j]`), and return `d` as soon as the target is popped - the first pop of a node is its final distance.

```text
dist = infinity, n x m
dist[0][0] = 0
pq = min-heap containing (0, 0, 0)

while pq is not empty:
    d, i, j = pq.pop()
    if (i, j) == (n-1, m-1): return d
    if d > dist[i][j]: continue
    for (x, y) in the four neighbours of (i, j):
        t = max(moveTime[x][y], d) + 1
        if t < dist[x][y]:
            dist[x][y] = t
            pq.push((t, x, y))
```

The invariant is that the heap's minimum tentative arrival is final: arrival time is non-decreasing in departure time (departing earlier never arrives later, and waiting is already folded into `max`), so Dijkstra's exchange argument applies even with the time-dependent-looking `max`. Any path that leaves the settled set departs at or after `d` and therefore arrives no earlier. Stale heap entries are skipped, and the start's own opening time is correctly ignored.

## Complexity

- **Time:** `O(n m log(n m))` - each room is settled once and each of its four edges relaxed once.
- **Space:** `O(n m)` for `dist` and the heap.

## Edge cases

- `moveTime[0][0]` positive: still ignored, you start there.
- All opening times zero: the answer is the Manhattan distance.
- A room opening long after you arrive: you wait, `max` handles it.
- `2 x 2` grid: one move right or down, then one more.
- Huge opening times: distances fit in a 64-bit integer; use `long long` in C++ for the infinity sentinel comparisons.
