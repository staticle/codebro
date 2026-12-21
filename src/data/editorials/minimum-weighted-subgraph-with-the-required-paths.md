Given a weighted directed graph and three distinct nodes `src1`, `src2`, `dest`, find the minimum total edge weight of a subgraph in which `dest` is reachable from both sources. With up to 10^5 nodes and edges and positive weights, the naive trap is to enumerate pairs of paths: the two routes may share a suffix, and summing two independent shortest paths double-counts shared edges, while forcing them to be disjoint misses better solutions. A BFS is also wrong because edges are weighted.

## The key observation

Any feasible subgraph can be seen as two paths from the sources that meet at some node `v` and continue to `dest` as a single shared route. So the answer is $\min_v \big(d(src1, v) + d(src2, v) + d(v, dest)\big)$.

The first two distances need Dijkstra on the graph; the last needs Dijkstra from `dest` on the reversed graph, since we need distances *into* `dest` from every node.

## Approach

- Build the adjacency list and its reverse, storing `(neighbor, weight)` pairs.
- Run Dijkstra from `src1`, from `src2`, and from `dest` on the reversed graph.
- For every node `v`, sum the three distances; take the minimum.
- If the minimum is still infinite (some source cannot reach `dest`), return `-1`.

```text
g, rg = adjacency lists
d1 = dijkstra(g, src1)
d2 = dijkstra(g, src2)
d3 = dijkstra(rg, dest)
ans = min(d1[v] + d2[v] + d3[v] for v in 0 .. n-1)
return -1 if ans >= INF else ans
```

For the upper bound, the union of three shortest paths realizing `d1[v]`, `d2[v]`, `d3[v]` is a valid subgraph, and its weight is at most the sum (shared edges are counted once, so the actual union is even lighter): `OPT <= min_v sum`. For the lower bound, take an optimal subgraph and one path from each source to `dest` inside it. Viewed backwards from `dest`, the two paths share a prefix and then split at some node `v` (choose `v` where they separate for the last time). An optimal subgraph can be assumed to have exactly this shape: if the two routes split, re-merge and split again, the closed detour between the crossings can be rerouted away because all weights are positive, only decreasing the subgraph's weight. Hence its edges decompose into the shared part `v -> dest`, branch `src1 -> v` and branch `src2 -> v`, and each segment weighs at least the corresponding shortest distance, giving `d1[v] + d2[v] + d3[v] <= OPT`. The two inequalities meet at equality. Dijkstra is valid because all weights are positive.

## Complexity

- **Time:** `O((n + m) log n)` for three Dijkstra runs, where `m = edges.length`.
- **Space:** `O(n + m)` for the two adjacency lists, three distance arrays and the heaps.

## Edge cases

- Unreachable `dest` from either source: the sum is infinite and the answer is `-1`.
- `v = dest`: the third term is 0, covering the case where both paths end there.
- `v = src1` or `v = src2`: the corresponding first term is 0.
- Parallel edges between the same pair: Dijkstra simply uses the cheaper one.
- No edges: all distances are infinite except the sources' own, answer `-1`.
- Distances can exceed 2^31 (up to 10^5 edges of 10^5), so use 64-bit arithmetic and a large sentinel.
