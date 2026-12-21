We have an `n x n` grid of elevations. Water rises with time: at time `t` every cell of elevation at most `t` is passable, and we can move between 4-adjacent passable cells. We want the earliest time at which `(0,0)` connects to `(n-1,n-1)`. The naive traps are binary searching the time with a fresh flood fill each time (correct but `O(n^2 log n)`), or running Dijkstra where the path cost is the maximum elevation rather than the sum - the problem is a minimax path, not a shortest path.

## The key observation

Elevations are distinct values in `[0, n^2)`, so each time step activates exactly one cell. Connectivity only ever grows as `t` increases, which is exactly what a disjoint-set union structure handles incrementally. At time `t` the reachable region from the start is precisely the DSU component containing `(0,0)` among active cells, so the answer is the first `t` at which the two corner cells share a root.

## Approach

- Flatten cell `(i,j)` to id `i*n + j`; initialize a parent array of size `n^2` with `parent[id] = id`.
- Build `hi`, where `hi[h]` is the id of the cell of elevation `h` (a permutation because values are unique).
- For each `t` from 0 to `n^2 - 1`, activate the cell `id = hi[t]` at row `id / n`, column `id % n`.
- Union it with every in-bounds 4-neighbour whose elevation is at most `t`.
- If `find(0) == find(n^2 - 1)`, return `t`.
- Return 0 as a fallback (never needed for valid input).

```text
parent = [0..n*n-1]
hi[grid[i][j]] = i*n + j
for t in 0..n*n-1:
    x, y = divmod(hi[t], n)
    for each neighbour (nx, ny) in bounds:
        if grid[nx][ny] <= t:
            union(x*n + y, nx*n + ny)
    if find(0) == find(n*n - 1):
        return t
```

Invariant: after iteration `t`, the DSU components are exactly the connected components of the subgraph induced by cells of elevation at most `t`, under 4-adjacency. Activation adds one cell, and unioning it with every already-active neighbour attaches it to each adjacent component, so no connection is missed and none is invented. The start and target are connected at time `t` if and only if they share a component, and since connectivity is monotone, the first such `t` is the minimum time - exactly the minimax path value.

## Complexity

- **Time:** `O(n^2 α(n^2))` - each cell is activated once, with at most four unions, and `α` is the inverse Ackermann factor.
- **Space:** `O(n^2)` for the parent array and the elevation index.

## Edge cases

- `n = 1`: the start is the target, and the check after `t = 0` returns `grid[0][0]`.
- Start elevation nonzero: no cell is active before its elevation, so the check simply waits.
- Answer at the maximum elevation: the loop covers every `t`, so it always terminates.
- Distinct elevations guarantee `hi` is fully filled; duplicates would need bucket lists instead.
- Path length never matters - only the highest cell on the route.
