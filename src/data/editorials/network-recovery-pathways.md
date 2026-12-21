You are given a directed acyclic graph of `n` nodes, an `online` mask, and a budget `k`. A path from `0` to `n - 1` is valid when every intermediate node is online and its total edge cost is at most `k`; its score is the smallest edge cost on it. Return the largest score over all valid paths, or `-1`. The trap is optimizing the two criteria greedily: the cheapest path may contain one tiny edge, and the path with the largest minimum edge may exceed the budget. Costs reach 10^9 and `k` reaches 5 * 10^13, so path costs need 64-bit arithmetic.

## The key observation

For a threshold `mid`, ask: is there a path from `0` to `n - 1` using only edges of cost at least `mid`, with total cost at most `k`? If yes, the same path also satisfies every smaller threshold, so feasibility is monotone in `mid`. The answer is therefore the largest feasible threshold - and since any path's score is one of its edge costs, that threshold equals the best score. The feasibility question is a shortest-path problem: with the expensive edges filtered out, Dijkstra from `0` on total cost gives the cheapest usable path, which is valid iff it is at most `k`.

## Approach

Build the adjacency list from edges whose two endpoints are online (the endpoints `0` and `n-1` are always online). Record the minimum and maximum usable edge cost as the binary-search bounds. Then binary search for the largest `mid` for which `check(mid)` succeeds, with `check` running Dijkstra while relaxing only edges of cost at least `mid`; it returns false as soon as a popped distance exceeds `k`, and true as soon as `n - 1` is popped. Finally return `mid` if it really is feasible, else `-1` (which also covers the case of no usable edges).

```text
build graph from online-endpoint edges; lo = min cost, hi = max cost
check(mid):
    dist[0] = 0, others = infinity; pq = [(0, 0)]
    while pq not empty:
        (d, u) = pop min
        if d > k: return false
        if u == n - 1: return true
        if dist[u] < d: continue
        for (v, w) in graph[u]:
            if w < mid: continue
            if d + w < dist[v]:
                dist[v] = d + w; push (dist[v], v)
    return false

while lo < hi:
    mid = (lo + hi + 1) / 2
    if check(mid): lo = mid else: hi = mid - 1
return lo if check(lo) else -1
```

`check(mid)` is exactly the statement above: Dijkstra computes the minimum total cost among paths whose intermediate nodes are online and whose edges all cost at least `mid` (the graph already excludes offline endpoints, and any path using an offline node is absent). It returns true iff that minimum is at most `k`. Because `check` is monotone, the binary search converges to the largest feasible integer threshold, which is the maximum score. The pruning is safe: Dijkstra pops distances in non-decreasing order, so once one exceeds `k`, no path within budget remains.

## Complexity

- **Time:** `O((n + m) log n * log C)` where `C` is the cost range (about 30 checks).
- **Space:** `O(n + m)` for the graph and distance array.

## Edge cases

- No path within budget (or no usable edges): `-1`.
- A direct edge `0 -> n-1`: trivially valid when its cost is within `k`.
- Zero-cost edges: `lo` can be `0`, and a zero-cost path has score `0`.
- Offline intermediate nodes remove every edge touching them.
- `k` smaller than any path cost: `-1`.
- Parallel paths sharing edges: Dijkstra handles them; only the cheapest prefix per node matters.
