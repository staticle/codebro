Given an undirected simple graph with `n` vertices and at most `1000` edges, return the length of its shortest cycle, or `-1` if it has none. The naive trap is DFS back-edge detection: it proves a cycle exists, but the back edge it finds may belong to a long cycle while a shorter one exists elsewhere. Also, a cycle can live entirely inside one component, so component bookkeeping alone is not enough.

## The key observation

Fix an edge `(u, v)`. Any cycle that uses this edge consists of the edge plus a path from `u` to `v` that avoids it, so the shortest cycle through `(u, v)` is `1 + dist(u, v)` in the graph with that single edge removed. Every cycle uses each of its edges, so taking the minimum of this quantity over all edges yields the global shortest cycle.

## Approach

- Build an adjacency list from `edges`.
- For every edge `(u, v)`, run a BFS from `u` that ignores `(u, v)` in both directions.
- If `v` is reached, the candidate cycle length is `dist[v] + 1`; keep the minimum.
- Return the minimum, or `-1` if no BFS ever reached its partner.

```text
g = adjacency list
ans = infinity
for (u, v) in edges:
    dist = [infinity] * n
    dist[u] = 0
    q = [u]
    while q not empty:
        i = q.pop()
        for j in g[i]:
            if (i, j) is (u, v) or (v, u):
                continue
            if dist[j] == infinity:
                dist[j] = dist[i] + 1
                q.push(j)
    ans = min(ans, dist[v] + 1)
return ans if ans < infinity else -1
```

BFS in an unweighted graph finds a shortest path, so `dist[v] + 1` is exactly the shortest cycle through `(u, v)`: the path plus the edge closes a cycle, and no shorter u-v path exists once the edge is removed. For every edge the candidate is a real cycle length, hence at least the true minimum. Conversely, the shortest cycle contains some edge `e`, and when `e` is removed the rest of that cycle is a path of length `len - 1`, so processing `e` produces a candidate no larger than `len`. The minimum over edges therefore equals the shortest cycle length.

## Complexity

- **Time:** `O(E * (V + E))` - one BFS per edge; with both at most `1000` this is a few million steps.
- **Space:** `O(V + E)` - the adjacency list, distance array, and queue.

## Edge cases

- No cycle (a forest): every BFS fails to reach its partner, returns `-1`.
- A triangle: the BFS for one of its edges finds the other path of length `2`, answer `3`.
- Disconnected graph: edges in different components are handled independently.
- A bridge `(u, v)`: removing it disconnects `u` from `v`, the candidate is infinite, and it is ignored.
- An edge dangling off a cycle: removing it still leaves a path around the cycle, but a longer one, so the minimum is unaffected.
- `n = 2` with one edge: no cycle, `-1`.
