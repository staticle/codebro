Each query `[p, q, limit]` asks whether two nodes are connected using only edges whose distance is strictly less than `limit`. With up to `10^5` edges and `10^5` queries, the naive trap is a fresh BFS or DFS per query: `O(queries * (n + edges))`, about `10^{10}` steps. What matters is that increasing the limit only adds edges - the usable edge sets are nested - so all queries can be answered in one sweep instead of one search each.

## Approach

1. Sort `edgeList` by edge distance.
2. Sort the query indices by `limit`, keeping each original index so answers land in the right slots.
3. Start a disjoint-set union (DSU) over the `n` nodes, each node alone.
4. Walk the queries in increasing limit. Before answering, union every edge with distance strictly less than `limit`, advancing a pointer through the sorted edges.
5. Record `find(p) == find(q)` for query `j` at its original index.

```text
distanceLimitedPathsExist(n, edgeList, queries):
    parent = [0, 1, ..., n-1]
    sort edgeList by distance
    order = query indices sorted by queries[i][2]
    ans = [false] * queries.length
    e = 0
    for i in order:
        (p, q, limit) = queries[i]
        while e < edgeList.length and edgeList[e][2] < limit:
            union(edgeList[e][0], edgeList[e][1])
            e += 1
        ans[i] = (find(p) == find(q))
    return ans
```

After the while loop, the DSU components are exactly the connected components of the subgraph containing all edges shorter than `limit`: union merges precisely the endpoints of included edges, and connectivity is transitive. Because queries are visited in non-decreasing limit, the pointer `e` only moves forward, so every edge a later query needs is already present and none is re-examined. A query is true exactly when `p` and `q` share a component, i.e. when some path uses only edges strictly below the limit. Sorting indices is what keeps the output in input order.

## Complexity

- **Time:** `O(E log E + Q log Q + (E + Q) α(N))` - two sorts dominate; each edge is unioned once and each query does two finds, where `α` is the near-constant inverse Ackermann factor.
- **Space:** `O(N + Q)` for the DSU arrays and the sorted query order (the answer array is `O(Q)`).

## Edge cases

- Multiple edges between the same pair are harmless - DSU unions are idempotent.
- `limit` no larger than every edge distance: nothing is unioned, so the answer is `false` (the problem guarantees `p != q`).
- An edge with distance exactly equal to `limit` is excluded, because the comparison is `<`, not `<=`.
- Connectivity may come from a long path, not a single edge - DSU handles this naturally.
- Answers must be returned in the original query order, which is why indices are sorted rather than the queries themselves.
- Path compression keeps `find` shallow even after a chain of `10^5` unions.
