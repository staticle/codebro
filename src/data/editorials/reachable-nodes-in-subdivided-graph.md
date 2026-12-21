Each original edge `[u, v, cnt]` becomes a path of `cnt` new nodes between `u` and `v`, so the subdivided graph can have about `E * cnt` nodes - up to `10^8` - while `maxMoves` can be `10^9`. Building that graph or walking it one move at a time is hopeless. The reference works on the original `n` nodes and counts each edge's interior afterwards.

## The key observation

Reaching an interior node of edge `(u, v)` requires first reaching `u` or `v`, so only shortest distances to original nodes matter. Crossing an edge costs `cnt + 1` moves (`cnt` new nodes plus the step into the far endpoint), which makes the original graph weighted and calls for Dijkstra from node 0. Afterwards, the reachable new nodes on an edge form a prefix from the `u` end and a suffix from the `v` end, whose union is easy to count.

## Approach

- Build the weighted graph: for each edge add `(v, cnt + 1)` to `u` and `(u, cnt + 1)` to `v`.
- Run Dijkstra from 0 to obtain `dist`.
- Count original nodes with `dist[u] <= maxMoves` (node 0 qualifies with distance 0).
- For each edge `[u, v, cnt]`, number its interior nodes 1..cnt from `u`. Node `t` is `t` moves from `u` and `cnt - t + 1` from `v`. Let `a = min(cnt, max(0, maxMoves - dist[u]))` and `b = min(cnt, max(0, maxMoves - dist[v]))`; nodes reachable from the `u` side are `t <= a`, from the `v` side `t >= cnt - b + 1`, so add `min(cnt, a + b)`.
- Return the total.

```text
g = weighted adjacency over n original nodes
for (u, v, cnt) in edges:
    g[u].add(v, cnt + 1)
    g[v].add(u, cnt + 1)

dist = Dijkstra(g, source = 0)

ans = number of u with dist[u] <= maxMoves
for (u, v, cnt) in edges:
    a = min(cnt, max(0, maxMoves - dist[u]))
    b = min(cnt, max(0, maxMoves - dist[v]))
    ans += min(cnt, a + b)
return ans
```

Dijkstra gives the true minimum moves to every original node. Any path to interior node `t` enters through an endpoint, so its distance is `min(dist[u] + t, dist[v] + cnt - t + 1)`, and it is reachable exactly when `t <= a` or `t >= cnt - b + 1`. The prefix and suffix overlap only when `a + b > cnt`, so their union has size `min(cnt, a + b)`. Interior nodes of different edges are distinct, and original nodes are counted once via `dist`, so the sum is exactly the number of reachable nodes.

## Complexity

- **Time:** `O((n + E) log n)` for Dijkstra with a binary heap, plus `O(E)` for the edge counting.
- **Space:** `O(n + E)` for the adjacency lists, distances, and heap.

## Edge cases

- Node 0 isolated: only it is reachable, answer 1.
- `maxMoves = 0`: only node 0.
- `cnt = 0`: no interior nodes; the edge still contributes 0 and its endpoints are counted through `dist`.
- Unreachable endpoint: `dist` is infinity, so clamp with `max(0, maxMoves - dist)` (use a bounded sentinel to avoid overflow).
- Both ends pass the middle: `a + b > cnt`, capped to `cnt` so nothing is double counted.
- An original node exactly `maxMoves` away still counts (`<=`).
