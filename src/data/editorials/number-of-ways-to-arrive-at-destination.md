You have `n` intersections and weighted **bi-directional** roads; count how many routes from `0` to `n - 1` use the shortest total travel time, modulo `10^9 + 7`. The graph is connected, `n <= 200`, and every time is positive.

The naive traps: a plain BFS counts fewest-road paths rather than fastest ones; a DFS enumerating all routes can blow up exponentially; and even after running Dijkstra, counting ways needs care - when a strictly shorter distance is found later, a previously accumulated count must be **replaced**, not added to.

## Approach

Run Dijkstra while carrying two arrays: `dist[v]`, the shortest time to `v`, and `ways[v]`, the number of shortest routes to `v`. The reference uses the `O(n^2)` "pick the closest unvisited vertex" variant over an adjacency matrix, a natural fit for `n <= 200`.

Initialize `dist[0] = 0`, `ways[0] = 1`, everything else infinite/zero. Each round, pick the unvisited `t` with the smallest `dist`, mark it final, and relax every neighbor `j`:

- if `dist[t] + g[t][j] < dist[j]`, a strictly shorter route exists: update `dist[j]` and **overwrite** `ways[j] = ways[t]`;
- if it is equal, add: `ways[j] += ways[t]`, modulo.

The answer is `ways[n - 1]` once all vertices are finalized.

```text
g = adjacency matrix (infinity where there is no road)
dist = [infinity] * n; dist[0] = 0
ways = [0] * n;        ways[0] = 1
visited = [false] * n
repeat n times:
    t = unvisited vertex with the smallest dist
    visited[t] = true
    for j in 0..n-1, j != t, g[t][j] < infinity:
        cand = dist[t] + g[t][j]
        if cand < dist[j]:
            dist[j] = cand
            ways[j] = ways[t]
        else if cand == dist[j]:
            ways[j] = (ways[j] + ways[t]) % MOD
return ways[n - 1]
```

Invariant: when a vertex `t` is marked final, `dist[t]` is the true shortest distance and `ways[t]` the exact number of shortest paths to it. Because all times are positive, any path reaching `t` through an unfinalized vertex is already longer, so the greedy choice is safe. For the count, every shortest path to `j` ends with an edge from a predecessor finalized earlier (positivity gives `dist[p] < dist[j]`); relaxation from `p` either creates that route (overwrite) or merges it (add). Each path contributes exactly once, and the modulo is applied only to additions.

## Complexity

- **Time:** `O(n^2)` - `n` rounds, each scanning the vertices twice.
- **Space:** `O(n^2)` for the matrix (a list of `O(E)` edges would also do).

## Edge cases

- `n = 1`: the start is the destination; `ways[0] = 1`.
- Two equal-length alternatives: both are counted by the `==` branch.
- A later shortcut to an already-counted vertex: the overwrite branch replaces the stale count.
- Long routes: distances can reach about `200 * 10^9`, so use 64-bit integers in fixed-width languages.
- The modulo applies to the count only, never to distances.
