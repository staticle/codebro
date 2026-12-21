You have a directed acyclic graph with `n` vertices and a list of directed edges. Return the smallest set of vertices from which every vertex is reachable. The answer is unique; any order is accepted.

The naive trap is to think about reachability directly - running a traversal from each candidate, or trying to cover the graph with the fewest sources, which smells like a hard set-cover problem. The acyclicity is the gift that makes it trivial: the only vertices that *must* be started from are those nothing points to, and in a DAG that set is already sufficient.

## The key observation

A vertex with in-degree 0 has no incoming edge, so no other vertex can reach it; it must be in the answer. Conversely, take any vertex with in-degree > 0 and walk backwards along an incoming edge repeatedly. You can never revisit a vertex (that would be a cycle), so the walk must stop, and it can only stop at a vertex with in-degree 0. Hence every vertex is reachable from some in-degree-0 vertex. The set of in-degree-0 vertices is therefore necessary, sufficient, and exactly the minimum.

## Approach

1. Create an in-degree counter for all `n` vertices.
2. For every edge `[u, v]`, increment the counter of `v`.
3. Collect every vertex `v` with in-degree 0, in increasing order.

```text
indeg = array of n zeros
for (u, v) in edges:
    indeg[v] += 1
ans = []
for v in 0 .. n-1:
    if indeg[v] == 0:
        ans.append(v)
return ans
```

The reference implementations only differ in the counter: Python uses a `Counter` over edge targets, JavaScript a plain integer array. Both ignore the source endpoint entirely, which is the point - the answer depends only on which vertices are never a target.

The argument above is a proof, not a heuristic: each source is forced (lower bound), and the backward-walk argument reaches a source from any vertex (upper bound), so the source set is both minimal and complete. Acyclicity is essential for the walk to terminate at in-degree 0; with a directed cycle, a strongly connected component could have every vertex with in-degree > 0 and no source, but such input is excluded.

## Complexity

- **Time:** $O(n + E)$ - one pass over the edges and one over the vertices.
- **Space:** $O(n)$ for the in-degree array (the output is separate).

## Edge cases

- A single source reaching everything: the answer has one vertex.
- Several disconnected pieces: each piece contributes its own sources.
- Isolated vertices: in-degree 0, so they are included (they can only be reached from themselves).
- The answer is never empty in a DAG with at least one vertex: following incoming edges backwards must terminate at in-degree 0.
- Edges may arrive in any order; only target counts matter.
