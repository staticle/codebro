An undirected weighted connected graph with `n <= 500` nodes; you may zero the weight of at most `k` edges on the path and want the shortest `s -> d` distance. Choosing which edges to zero is the combinatorial trap - `k` can be as large as `n-1` and the choices multiply. Plain Dijkstra is also insufficient because it cannot express "this edge was free". The way out is to put the number of used hops into the state.

## Approach

Run Dijkstra on states `(u, t)`: at node `u` having used `t` free hops. Relaxing an edge `(u, v, w)` has two outcomes - pay `w` and stay at `t`, or, when `t < k`, spend a hop and reach `(v, t+1)` at zero cost. Distances live in an `n x (k+1)` table initialized to infinity, with `dist[s][0] = 0`. The answer is the minimum over `dist[d][t]` because the budget is "at most `k`", not exactly `k`.

```text
dist = [[infinity] * (k + 1) for _ in range(n)]
dist[s][0] = 0
heap = [(0, s, 0)]
while heap is not empty:
    d, u, t = pop minimum
    for (v, w) in adj[u]:
        if t + 1 <= k and dist[v][t + 1] > d:
            dist[v][t + 1] = d
            push (d, v, t + 1)
        if dist[v][t] > d + w:
            dist[v][t] = d + w
            push (d + w, v, t)
return min(dist[d][0 .. k])
```

The state graph has only non-negative edge weights (either `w >= 1` or 0), and every walk from `(s, 0)` to `(d, t)` corresponds exactly to a walk in the original graph in which `t` edges are free and the rest are paid, with cost equal to the paid weight. Dijkstra computes shortest distances in that state graph, and taking the minimum over `t <= k` gives the shortest path that frees at most `k` edges.

## Complexity

- **Time:** $O(k \cdot E \log(kn))$ in the worst case - there are $O(kn)$ states, each scans its adjacency once, and every relaxation may cost a heap operation.
- **Space:** $O(kn)$ for the distance table and the heap.

## Edge cases

- `k = 0`: reduces to ordinary Dijkstra from `s`.
- `k` at least the number of edges on some `s -> d` path: that path becomes free, answer 0 even though `s != d`.
- A direct edge `s-d`: either pay it or spend one hop.
- Weights up to `10^6`: with `n <= 500` distances fit in a 32-bit int (at most about $5 \cdot 10^8$), though a 64-bit accumulator is safer.
- The graph is connected by the constraints, so `d` is reachable and `dist[d]` always has a finite entry.
- Using fewer than `k` hops is allowed and often optimal, hence the minimum over `t`.
