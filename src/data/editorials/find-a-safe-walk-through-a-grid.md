Walk from the top-left to the bottom-right cell in four directions; every unsafe cell entered (`grid[i][j] == 1`, the start included) costs one health, and the walk succeeds if health is still at least 1 on arrival. With `m, n <= 50` the trap is a plain BFS or DFS with a visited set: the first route reaching a cell is not the cheapest, so marking cells visited can prune the only affordable continuation. Exhaustive path search is exponential, and a greedy "prefer safe cells" rule can dead-end.

## The key observation

The question is a shortest-path question: give each cell weight `grid[i][j]` and compute the minimum total weight of a path from the start to the goal. The walk is safe iff that minimum is `< health`. Weights are 0 or 1 and never negative, so repeated relaxation converges to the true distances.

## Approach

- Fill `dist` with infinity, set `dist[0][0] = grid[0][0]` and enqueue the start.
- Pop `(x, y)`; for each in-bounds neighbour `(nx, ny)`, if `dist[nx][ny] > dist[x][y] + grid[nx][ny]`, lower it and enqueue the neighbour.
- Return `dist[m-1][n-1] < health`.

```text
dist = infinity matrix
dist[0][0] = grid[0][0]
q = queue with (0, 0)
while q not empty:
    x, y = q.pop()
    for each neighbour (nx, ny) of (x, y):
        if in bounds and dist[nx][ny] > dist[x][y] + grid[nx][ny]:
            dist[nx][ny] = dist[x][y] + grid[nx][ny]
            q.push((nx, ny))
return dist[m-1][n-1] < health
```

This is queue-based Bellman-Ford: whenever a distance decreases, its cell is re-queued, so all of its outgoing edges are relaxed again. When the queue empties no edge can be relaxed any more, i.e. `dist[v] <= dist[u] + w(u, v)` for every edge - the optimality condition for shortest paths with non-negative weights. Since `dist[0][0]` charges the start cell and each move adds the entered cell's cost, every `dist` value is the minimum health a path to that cell loses. The final health is `health - dist`, positive exactly when `dist < health`.

## Complexity

- **Time:** worst case `O((mn)^2)` for the queue relaxation, typically near-linear; using a deque and pushing 0-weight neighbours to the front (0-1 BFS) makes the worst case `O(mn)`. At 50x50 either is well within limits.
- **Space:** `O(mn)` for the distance matrix and the queue.

## Edge cases

- `health = 1`: only a path of all-safe cells works, including the start.
- `grid[0][0] = 1`: the start itself costs one.
- One row or one column: only one route exists.
- All cells unsafe: a monotone path visits `m+n-1` cells, so `health = m+n` succeeds and `health = m+n-1` fails.
- The comparison is strict: arriving with exactly 0 health is not enough.
- The infinity sentinel must exceed any real cost; `m*n + 1` is enough.
