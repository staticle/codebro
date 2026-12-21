Same setup as Redundant Connection, but directed: a rooted tree lost its tree property after one extra directed edge. Return the removable edge, preferring the last in input order on ties. The extra edge can break things in two different ways, and the trap is handling only one: it can give some node two parents, or - when it points at the root - create a directed cycle with every indegree still at most one.

## The key observation

If a node has indegree 2, one of its two incoming edges is the extra one; the rest of the graph is otherwise a rooted tree. If every indegree is at most 1, then there is exactly one cycle, and the extra edge is on it, so the first cycle-closing edge in input order is the last edge of that cycle - the same argument as the undirected problem.

## Approach

- Count indegrees; collect `dup`, the indices of edges whose target has indegree 2 (at most two such indices, and they share the target).
- Run union-find over the directed edges interpreted as undirected.
- If `dup` is non-empty: process all edges except `dup[1]`. If any edge closes a cycle, return `edges[dup[0]]`; otherwise return `edges[dup[1]]`.
- If `dup` is empty: process all edges and return the first that closes a cycle.

```text
indeg[v] += 1 for each edge (u, v)
dup = [i for i, (u, v) in edges if indeg[v] == 2]
parent = [0 .. n-1]
if dup:
    for i, (u, v) in edges:
        if i == dup[1]: continue
        if find(u-1) == find(v-1): return edges[dup[0]]
        union(u-1, v-1)
    return edges[dup[1]]
for i, (u, v) in edges:
    if find(u-1) == find(v-1): return edges[i]
    union(u-1, v-1)
```

In the two-parent case, exactly one of the two incoming edges at the target is extra. Removing the later one is the preferred tie-break, but only if it actually leaves a tree: if a cycle survives without it, it cannot be the extra edge (removing the true extra edge must leave a rooted tree, which is acyclic), so the earlier one is. If no cycle survives, the later edge is a correct - and preferred - answer. In the no-duplicate case every node has indegree at most one, and a single cycle must exist because there are `n` edges over `n` nodes; the first cycle-closing edge under union-find is the last edge of that cycle in input order, matching the tie-break, and removing it leaves `n-1` edges, connected and acyclic, hence a rooted tree.

## Complexity

- **Time:** `O(n α(n))` with union by rank; the reference's path compression alone is `O(n log n)` amortized.
- **Space:** `O(n)` for indegrees and the parent array.

## Edge cases

- Extra edge points at the root: `[[1,2],[2,3],[3,1]]` returns `[3,1]`.
- Two parents: `[[1,2],[1,3],[2,3]]` returns `[2,3]`.
- Two parents plus a cycle: `[[1,2],[2,3],[3,4],[4,1],[1,5]]` returns `[4,1]` - dropping `[1,5]` leaves the `1-2-3-4-1` cycle, so `[4,1]` is the culprit.
- At most one node can have indegree 2.
- `u != v` is guaranteed, so there are no self-loops.
- Node labels are 1-based.
