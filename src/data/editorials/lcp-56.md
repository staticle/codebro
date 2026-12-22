The token rides conveyor belts on a grid of arrows. Leaving a cell costs nothing when the token moves the way that belt points and one cast otherwise, because the hero may temporarily turn that belt. The goal is the minimum total casts from `start` to `end`. Treating all four moves as equal - plain BFS by number of steps - minimizes distance, not casts. The right model is a shortest path with 0/1 edge weights, which a deque handles in linear time.

## The key observation

From a cell, the edge in the belt's direction has weight `0`; the other three directions have weight `1`. Weights are only `0` or `1`, so 0-1 BFS applies: relax into the front of the deque for a `0` edge and the back for a `1` edge. Distances are then popped in nondecreasing order and each cell settles once.

## Approach

- Encode `^, >, v, <` as `0, 1, 2, 3` with matching row/column deltas.
- Set `dist[start] = 0` and push `start` on a deque.
- Pop `u`; if it is `end`, return its distance.
- For each direction `k`, compute `w = 0` if `k` matches the belt at `u`, else `1`; if the neighbour is inside the grid and `dist[u] + w` improves it, relax and push it to the front for `w = 0`, the back otherwise.

```text
dist = INF everywhere; dist[start] = 0
q = deque([start])
while q:
    u = q.popleft()
    if u == end: return dist[u]
    for k in 0..3:
        v = u + delta[k]
        if v outside grid: continue
        w = (k == belt(u)) ? 0 : 1
        if dist[u] + w < dist[v]:
            dist[v] = dist[u] + w
            if w == 0: q.appendleft(v) else: q.append(v)
```

A path's weight is exactly the number of moves that do not follow the belt, and each such move is one cast; moves along the belt need none. Conversely any cast sequence corresponds to such a path, so the shortest path equals the minimum casts. The 0-1 BFS invariant - the deque holds vertices at distance `d` or `d + 1`, front first - guarantees that the first pop of `end` is optimal. Casts are temporary, but an optimal path never repeats a cell (nonnegative weights), so no belt is needed twice and the reversion never matters.

## Complexity

- **Time:** `O(mn)` - every cell and each of its four outgoing edges is processed a constant number of times.
- **Space:** `O(mn)` for `dist` and the deque.

## Edge cases

- `start == end`: returns `0` immediately.
- One row or one column: bounds checks are the only guard needed.
- The end is always reachable by casting on every step, so the loop always returns.
- The belt under `end` is never consulted.
- A `0`-cost cycle cannot improve distances because a cell relaxes only on a strict improvement.
