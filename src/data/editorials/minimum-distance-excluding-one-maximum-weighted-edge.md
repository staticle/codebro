In a connected simple undirected graph with `n <= 5 * 10^4` nodes and positive edge weights at most `5 * 10^4`, find the minimum cost of a path from `0` to `n - 1`, where a path's cost is the sum of its edge weights excluding the maximum-weight edge on the path (exactly one such edge is excluded, even if several tie). The traps are running Dijkstra once per candidate edge to exclude, and trying to track "the first" maximum along a path - neither is needed.

## The key observation

For a fixed path, excluding its maximum edge is the best possible single exclusion, so the answer equals the minimum, over all pairs "(path, one chosen edge made free)", of the remaining sum. That is a plain shortest path on a layered graph: a state is `(node, used)` where `used` says whether the free edge has been consumed; an edge can be traversed at cost `w` staying in the same layer, or - only from layer `0` - at cost `0` moving into layer `1`. Minimizing over all choices of the free edge automatically picks the path's maximum, since keeping any other positive edge in the sum would be worse.

## Approach

The reference runs Dijkstra over the `2n` states from `(0, 0)`: from `(u, used)` it relaxes `(v, used)` with `cost + w`, and from layer `0` also relaxes `(v, 1)` with `cost` alone. The first pop of a state at `(n - 1, 1)` is the answer.

```text
dist[v][0] = dist[v][1] = INF; dist[0][0] = 0
pq = [(0, 0, 0)]
while pq not empty:
    (cost, u, used) = pop minimum
    if cost > dist[u][used]: continue
    if u == n-1 and used == 1: return cost
    for (v, w) in adj[u]:
        relax (v, used) with cost + w
        if used == 0: relax (v, 1) with cost
return dist[n-1][1]
```

Every state walk corresponds to a real path in which exactly one edge is discounted, with cost equal to the path total minus that edge, and conversely every "(path, excluded edge)" pair is such a walk: pay all edges, take one for free. All weights are non-negative, so Dijkstra is exact and the heap pops costs in non-decreasing order, making the first pop of the target in layer `1` minimal. Requiring `used == 1` at the target guarantees at least one edge was excluded; since `n >= 2` and the graph is connected, every path has at least one edge, so the requirement is always satisfiable.

## Complexity

- **Time:** `O(m log n)` for `m` edges - each edge contributes a constant number of layered relaxations over `2n` states.
- **Space:** `O(n + m)` for the adjacency lists and distance table.

## Edge cases

- A direct `0` to `n-1` edge with a huge weight: excluding that edge makes the path free, e.g. `[[0,1,1],[1,2,1],[0,2,50000]]` returns `0` via the direct edge minus itself (cost `0`), beating the two-light-edge path (cost `1`).
- `n = 2`: the single edge is the path's maximum and is excluded, answer `0`.
- Ties for the maximum weight: exactly one is excluded regardless of traversal order.
- The graph is guaranteed connected, so `dist[n-1][1]` is finite.