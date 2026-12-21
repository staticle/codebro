You start at the top-left cell at time 0 and want the earliest time you can be at the bottom-right cell, moving one cell per second in the four directions. A cell may only be entered at a time at least `grid[row][col]`. The trap is plain BFS on moves: the grid is not uniform in time, and you may need to wait before entering a high-value cell, so the answer is a shortest path in time, not in steps. With up to $10^5$ cells, retrying paths is too slow.

## The key observation

Two facts make the problem tractable. First, waiting is possible, but only in pairs of seconds: from any reached cell you can step to a neighbor and back, so any even number of seconds can be burned while ending where you started. Second, every move takes exactly one second, so all arrival times at a cell share the parity of its distance from the start. If you arrive at time `t` next to a cell requiring `g`, the earliest entry time is the smallest value $\ge \max(t+1, g)$ with the parity of $t+1$ - when $t+1 < g$, that is `g + (g - (t + 1)) % 2`.

There is one exception: if both cells adjacent to the start require more than 1 second, the first move is impossible - there is no reached neighbor to bounce off - so the answer is `-1`.

## Approach

Run Dijkstra over cells keyed by time. For a neighbor reached at `nt = t + 1`, if `nt < grid[x][y]`, round up to the first time of the correct parity: `nt = grid[x][y] + (grid[x][y] - nt) % 2`. Relax the distance and push.

```text
if grid[0][1] > 1 and grid[1][0] > 1:
    return -1

dist[0][0] = 0
pq.push((0, 0, 0))
while pq not empty:
    t, i, j = pq.pop()            // smallest t first
    if (i, j) is the target:
        return t
    for each in-bounds neighbor (x, y):
        nt = t + 1
        if nt < grid[x][y]:
            nt = grid[x][y] + (grid[x][y] - nt) % 2
        if nt < dist[x][y]:
            dist[x][y] = nt
            pq.push((nt, x, y))
```

Dijkstra's invariant holds because the arrival-time function is monotone: reaching a cell later never lets you leave it earlier, since the waiting rule is non-decreasing in `t`. When a cell is popped, no path through unsettled cells can be faster, so its time is final. The parity adjustment is necessary - moves fix the parity - and sufficient: the difference is even and can be spent bouncing between the current cell and the one you came from, and after the first move (guaranteed possible by the early check) such a neighbor always exists. Hence each relaxation is exactly the earliest feasible arrival along that edge.

## Complexity

- **Time:** $O(m n \log(m n))$ - each cell is settled once and each edge relaxed once.
- **Space:** $O(m n)$ for the distance matrix and the heap.

## Edge cases

- Blocked start (`grid[0][1] > 1` and `grid[1][0] > 1`): `-1`; no other unreachable case exists.
- Large grid values ($10^5$): times stay around $2 \cdot 10^5$, well within 32 bits, but the parity rounding matters.
- A neighbor with `grid == nt`: entered immediately, no wait.
- A neighbor with `grid == nt + 1`: the wait is two seconds, because one second would flip the parity.
- Target adjacent to the start: reached at time 1 when allowed, otherwise the bounce logic applies.
