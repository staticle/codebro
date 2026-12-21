An undirected weighted graph has a disappearance time per node: reaching node `i` at time `t` is only allowed when `t < disappear[i]`. Return the earliest valid arrival time from node 0 to every node, or `-1`. The naive traps are plain BFS (which ignores the weights), Dijkstra without the deadline (which happily reports paths that arrive after a node has vanished), and checking disappearance only at the end instead of while routing - a node used as an intermediate after its deadline invalidates everything downstream.

## Approach

Run Dijkstra from node 0 with `dist[0] = 0`. When relaxing an edge `(u, v, w)`, the candidate is `nd = dist[u] + w`, and it is accepted only if it improves `dist[v]` *and* `nd < disappear[v]`. The strict inequality matters: a node disappearing exactly when you arrive cannot be visited. At the end, map each distance to `dist[i] < disappear[i] ? dist[i] : -1` (the filter is a final consistency check; the start node has `dist = 0` and `disappear[0] >= 1`).

```text
dist = [infinity] * n
dist[0] = 0
pq = min-heap of (0, 0)
while pq not empty:
    (du, u) = pop
    if du > dist[u]: continue
    for (v, w) in adjacency[u]:
        nd = dist[u] + w
        if nd < dist[v] and nd < disappear[v]:
            dist[v] = nd
            push (nd, v)
return [d if d < disappear[i] else -1 for i, d in enumerate(dist)]
```

Dijkstra's invariant - each popped node has its final shortest distance - holds restricted to the nodes that were reached validly, because all edge weights are positive and the heap always pops the smallest tentative distance. The deadline guard keeps the search inside valid arrivals: a node is pushed only with an arrival strictly before its disappearance. Pruning cannot lose an optimal path: arrival times along a path are non-decreasing, so if a path reaches `v` in time but passes `u` after `disappear[u]`, then the shortest valid arrival at `u` is earlier, and continuing from there reaches `v` no later - the pruned path is dominated. Stale heap entries are discarded by the `du > dist[u]` check.

## Complexity

- **Time:** `O((n + m) log n)` - each edge is relaxed once per endpoint and the heap holds `O(m)` entries.
- **Space:** `O(n + m)` for adjacency and distances.

## Edge cases

- Node 0 is reachable at time 0, and `disappear[i] >= 1`, so the source always qualifies.
- Disconnected graphs: unreached nodes keep infinity and become `-1`.
- Multiple edges between the same pair are all relaxed; the lightest wins naturally.
- Arriving exactly at `disappear[i]` is rejected by the strict `<`.
- A node reachable only through an already-vanished node stays at `-1`, which the pruning handles without special cases.
- Edge weights are positive, so distances strictly increase along a path - the argument behind the pruning and the Dijkstra invariant both depend on that.
