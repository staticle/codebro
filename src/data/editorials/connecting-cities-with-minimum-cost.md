Each connection is a weighted undirected edge between two of `n` cities. We must keep a subset that connects every city with minimum total cost, or report `-1`. That is exactly the minimum spanning tree problem. The naive traps are running Dijkstra from city 1 - which minimizes distance to each city, not total edge cost - and connecting each city by its cheapest incident edge, which can create cycles and still leave cities isolated.

## Approach

- Sort `connections` by cost.
- Set up union-find over cities `0..n-1`: `parent` starts as itself, `find` follows parent pointers with path compression.
- Sweep edges cheapest first. If both endpoints already share a root, skip: the edge closes a cycle.
- Otherwise union the roots, add the cost, and decrement the component count (starting from `n`).
- As soon as one component remains, return the accumulated cost; if the sweep ends first, return `-1`.

```text
sort connections by cost
p = [0, 1, ..., n-1]
components = n
ans = 0
for (x, y, cost) in connections:
    x = x - 1; y = y - 1
    rx = find(x); ry = find(y)
    if rx == ry: continue
    p[rx] = ry
    ans += cost
    components -= 1
    if components == 1: return ans
return -1
```

This is Kruskal's algorithm. An accepted edge always joins two different components, so the kept edges form a forest, and it spans as soon as `n - 1` edges are accepted. For optimality, use the cut argument: when an edge is considered, every cheaper edge has already been processed, so no cheaper edge crosses the cut between this edge's component and the rest - the edge is a light edge of that cut and is safe to add to some MST. A rejected edge has both endpoints already connected by cheaper edges, so dropping it never disconnects anything. If the sweep ends with several components, no edge remains between them, so no spanning tree exists and `-1` is correct.

## Complexity

- **Time:** `O(E log E)` for sorting plus `O(E α(n))` for union-find.
- **Space:** `O(n)` for the parent array.

## Edge cases

- Disconnected graph (second example): components stay above 1, return `-1`.
- Zero-cost connections: accepted like any other edge.
- Parallel or redundant edges: the DSU skips them once the endpoints are joined more cheaply.
- Cities with no connections at all: they stay isolated and force `-1`.
- Early exit stops before processing the remaining sorted edges.
- `n = 1`: already connected and needs no edge; the constraints (`x != y`, both at most `n`) leave no legal connection anyway.
