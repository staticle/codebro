Find the minimum total edge weight of a path from node 0 to node `n - 1` in a directed weighted graph such that the concatenated labels of the nodes along the path contain at most `k` consecutive identical characters. Both `n` and the edge count reach `5 * 10^4` with `k <= 50`, and nodes and edges may be revisited. Plain Dijkstra over nodes is the trap: the same node can be reachable along paths with different trailing run lengths, and the cheaper arrival may be a dead end - a run of `k + 1` identical labels makes the path illegal no matter how cheap it is.

## The key observation

The constraint only needs to know the length of the current trailing run of identical labels. The state `(node, run)` with `run` in `1..k` is Markov: arriving at `v` from `u`, the new run is 1 if the labels differ and `run + 1` otherwise, and any run exceeding `k` is simply dropped.

## Approach

- Build the adjacency list; `dist[u][c]` is the minimum cost of reaching `u` with trailing run exactly `c`, for `c` in `1..k`.
- Seed `dist[0][1] = 0` and push `(0, 0, 1)` onto a min-heap keyed by cost.
- Pop the cheapest state `(d, u, cur)`; if `u == n - 1`, return `d` immediately. Skip stale pops with `d > dist[u][cur]`.
- Relax each edge `u -> v` with weight `w`: `nxt = 1` if `labels[v] != labels[u]`, else `cur + 1`; if `nxt <= k` and `d + w < dist[v][nxt]`, update and push.
- If the heap empties, return -1.

```text
dist = [[INF] * (k + 1) for _ in range(n)]
dist[0][1] = 0
pq = min-heap containing (0, node 0, run 1)
while pq not empty:
    d, u, cur = pq.pop-min()
    if u == n - 1: return d
    if d > dist[u][cur]: continue
    for v, w in adj[u]:
        nxt = 1 if labels[v] != labels[u] else cur + 1
        if nxt <= k and d + w < dist[v][nxt]:
            dist[v][nxt] = d + w
            pq.push((d + w, v, nxt))
return -1
```

All weights are at least 1, so Dijkstra's invariant applies to the expanded state graph: states pop in non-decreasing cost. When a state at node `n - 1` pops first, its cost is the minimum over all valid paths - the run value at that moment matters only for reachability of other states, not for the answer. The run transition depends only on `(labels[u], labels[v], cur)`, so no further history is needed, and paths that would exceed `k` simply fail to relax, which is exactly the constraint.

## Complexity

- **Time:** `O(kE log(kn))` - up to `n(k + 1)` states, each edge relaxed from up to `k + 1` run values.
- **Space:** `O(nk + E)`.

## Edge cases

- `n == 1`: the start is already the target, answer 0.
- `k = 1`: no two consecutive nodes on the path may share a label.
- Target unreachable under the constraint: return -1.
- All labels identical: runs grow 1, 2, ..., and paths longer than `k` nodes are illegal.
- Revisiting nodes is allowed; the `(node, run)` state makes cycles harmless.
