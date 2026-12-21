Given a connected weighted graph, classify every edge as critical (it belongs to every minimum spanning tree) or pseudo-critical (it belongs to some MST but not all). With up to 100 vertices and 200 edges, enumerating spanning trees is out, and classifying by weight alone fails precisely when equal weights compete - an edge of a given weight may be replaceable by another edge of the same weight or not, depending on the rest of the graph. Kruskal's structure is the way in.

## Approach

- Attach each edge's original index, then sort edges by weight.
- Run Kruskal once to get the MST weight `v`.
- For each edge `i`, run Kruskal excluding it. If the forest does not span the graph, `i` is critical - no spanning tree avoids it. If it spans but with weight `k > v`, `i` is critical as well - every spanning tree without it is heavier. Otherwise, force `i` into the tree first, complete with Kruskal, and if the total equals `v`, `i` is pseudo-critical.

```text
for i, e in edges: e.append(i)
edges.sort(by weight)
uf = UnionFind(n)
v = sum(w for (u, x, w, i) in edges where uf.union(u, x))
ans = [[], []]
for (u, x, w, i) in edges:
    uf = UnionFind(n)
    k = sum(z for (a, b, z, j) in edges where j != i and uf.union(a, b))
    if uf.components > 1 or k > v:
        ans[0].append(i)
        continue
    uf = UnionFind(n)
    uf.union(u, x)
    k = w + sum(z for (a, b, z, j) in edges where j != i and uf.union(a, b))
    if k == v:
        ans[1].append(i)
return ans
```

The first test decides "in every MST": an edge is avoidable exactly when some spanning tree without it is still minimum. If exclusion disconnects the graph there is no such tree; if the best tree without it is heavier than `v`, none is minimum. The second test decides "in some MST": forcing `i` and completing greedily yields the cheapest spanning tree that contains `i`, so its weight equals `v` exactly when an MST contains `i`. Edges that passed the first test are skipped by `continue`, so the second list contains only the edges that are in some but not all MSTs.

## Complexity

- **Time:** `O(m log m + m^2 α(n))` - sorting once, then two Kruskal runs per edge, each near-linear with union-find.
- **Space:** `O(n + m)` for the union-find and the edge list copies.

## Edge cases

- All weights equal: no edge is critical unless the graph has a single spanning tree; typically all are pseudo-critical.
- `n = 2`: the only edge is critical.
- Multiple edges of the same weight between overlapping components: handled by the two Kruskal tests, not by weight comparison.
- Indices are reported in the original edge order, not the sorted order.
- The graph is guaranteed connected, so `v` always exists.
