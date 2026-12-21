We have an undirected weighted graph and queries `(s, t)`. A walk may repeat vertices and edges, and its cost is the bitwise AND of the weights it traverses - the *minimum* such cost is requested, or `-1` if `t` is unreachable. The naive trap is running a per-query search with AND as the "distance": AND is not additive, it only ever clears bits, and a shortest-path formulation over subsets of bits explodes. With `10^5` queries a per-query traversal is also hopeless.

## The key observation

Inside one connected component, the answer between any two vertices is the AND of *all* edge weights in that component. Two facts pin this down. First, AND is monotone: including more edges can only clear bits, so a walk that uses a subset of a component's edges has cost greater than or equal to the AND of the whole component. Second, a walk can include any edge it likes - walk to its endpoint, traverse it, walk back - and repeating an edge does not change the AND (idempotence). A tour that visits every edge therefore realizes the component-wide AND exactly.

## Approach

Union the endpoints of every edge with a disjoint-set structure. Keep one AND value per component root, initialized to `-1` (all bits set, the identity of AND), and fold every edge weight into `g[find(u)]`. A query is then answered by comparing roots: same component means `g[root]`, different components mean `-1`. The degenerate `s == t` query returns `0` (an empty walk), though the constraints exclude it.

```text
uf = union-find over n vertices
for (u, v, w) in edges:
    uf.union(u, v)
g = [-1] * n
for (u, v, w) in edges:
    g[uf.find(u)] &= w
answer = []
for (s, t) in queries:
    if s == t: answer.push(0)
    else if uf.find(s) != uf.find(t): answer.push(-1)
    else: answer.push(g[uf.find(s)])
return answer
```

The union-find maintains the invariant that two vertices share a root exactly when a chain of edges connects them, so it separates exactly the reachable pairs. For a connected pair, `g[root]` is the AND of every edge in the component, which the two-part argument above shows is both a lower bound for every walk and achievable. Unreachable pairs have no walk at all, so `-1` is correct. Folding edge weights by the root of `u` is safe because both endpoints lie in the same component after the unions.

## Complexity

- **Time:** `O((n + m + q) * alpha(n))` - near-linear union-find work, one pass over edges and queries.
- **Space:** `O(n)` for the parent, size, and AND arrays (plus the adjacency-free edge list already given).

## Edge cases

- Isolated vertices: their queries answer `-1`.
- Multiple edges between the same pair: all are folded into the AND, which is correct since a walk may use all of them.
- A zero-weight edge clears every bit: the whole component answers `0`.
- `s == t` is excluded by the constraints; the reference returns `0` for that empty walk.
- The graph may be disconnected; queries never leak across components.
