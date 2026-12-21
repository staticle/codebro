Each house either gets a well (cost `wells[i-1]`) or water piped from somewhere already connected. We need the cheapest way to give every house water. The naive traps are per-house greedy ("build a well if it is cheaper than one pipe") and running Dijkstra from one source: the well choice is itself a source-selection decision, and the optimal plan may build several wells. The clean model is a graph with a virtual water node.

## Approach

- Add a virtual node 0 representing the water supply.
- For each house `i`, add an edge `(0, i)` with cost `wells[i-1]`: building that well.
- Keep pipes as undirected weighted edges between houses.
- Every valid plan makes each house connected to node 0, directly or through pipes - so it contains a spanning tree of this `n+1` node graph. Conversely, a spanning tree is a valid plan: its edges to 0 are wells, its other edges are pipes.
- The answer is therefore the MST. Run Kruskal: sort all edges by cost, union endpoints with a disjoint-set structure, and add an edge's cost whenever it joins two components.
- Stop after `n` successful unions, when all `n+1` nodes are connected.

```text
edges = pipes + [[0, i, wells[i-1]] for i in 1..n]
sort edges by cost
parent = [0, 1, ..., n]
ans = 0; need = n
for (a, b, c) in edges:
    if find(a) != find(b):
        union(a, b)
        ans += c
        need -= 1
        if need == 0: return ans
```

Water reaches a house exactly when it is connected to some well, so a plan is valid iff every house is connected to node 0 in the augmented graph. A minimum-cost connected subgraph can be reduced to a spanning tree, and an MST is exactly the cheapest such tree. Kruskal is correct by the cut property: the cheapest edge crossing any cut belongs to some MST, and the disjoint-set structure takes each next cheapest edge that does not create a cycle. The early exit is safe because `n` edges suffice to connect `n+1` nodes.

## Complexity

- **Time:** $O((n + m) \log(n + m))$ for the sort, plus near-linear disjoint-set work with path compression; `m = pipes.length`.
- **Space:** $O(n + m)$ for the edge list and parent array.

## Edge cases

- A very cheap well at one house with everything piped to it.
- Several wells can be optimal when houses are far apart.
- Parallel pipes between the same pair: Kruskal keeps the cheapest connecting one and skips the rest.
- Zero-cost wells or pipes are handled naturally.
- The well edges alone always connect everything, so the loop never runs out of edges.
