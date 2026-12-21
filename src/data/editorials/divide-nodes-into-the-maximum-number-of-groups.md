An undirected, possibly disconnected graph on `n` nodes must be split into `m` numbered groups so that every edge joins groups whose indices differ by exactly one. Return the largest possible `m`, or `-1` if no such split exists. With `n <= 500` and up to $10^4$ edges, an $O(n \cdot (n+m))$ solution is comfortable. The naive trap is to color one component greedily from an arbitrary root and accept the number of layers obtained - that is valid but rarely maximal, since a different root can stretch the component across more groups.

## The key observation

Fix a connected component and a root. Along an edge the group index must change by exactly one, so once the root's group is chosen, every group index is forced to be the BFS distance from the root plus one. Two things follow. First, the graph must be bipartite: adjacent nodes have distances differing by at most one, and if an edge joins two nodes of equal parity the requirement is impossible - this is exactly an odd cycle. Second, in a bipartite component the BFS distances of every edge automatically differ by exactly one (they differ by at most one, and bipartiteness makes the difference odd), so the layered assignment is always valid. The component's best is then the largest BFS depth over all roots, i.e. its diameter plus one.

## Approach

For every node `i`, run a BFS inside its component with a fresh distance array. While scanning an edge `(a, b)`, if `b` is unvisited assign `dist[b] = dist[a] + 1` and track the maximum depth; if `b` is already visited and `|dist[b] - dist[a]| != 1`, return `-1`. Track the smallest node index of the component as its representative `root`, and store `d[root] = max(d[root], depth)` so each component keeps its best result across all roots. The answer is the sum over components.

```text
for i in 0..n-1:
    q = [i]; dist = [0]*n; dist[i] = 1
    mx = 1; root = i
    while q not empty:
        a = q.pop_front()
        root = min(root, a)
        for b in g[a]:
            if dist[b] == 0:
                dist[b] = dist[a] + 1
                mx = max(mx, dist[b])
                q.push(b)
            elif abs(dist[b] - dist[a]) != 1:
                return -1
    d[root] = max(d[root], mx)
return sum(d)
```

The BFS distances are shortest-path distances, so the `|difference| = 1` check accepts exactly bipartite edges and rejects exactly the odd-cycle edges; returning `-1` is therefore correct. For a bipartite component, the assignment `group(v) = dist(v) + 1` from root `r` uses `ecc(r) + 1` groups, and `d[root]` keeps the maximum over all roots. Conversely any valid grouping with `m` groups has a node in group 1 and one in group `m`; a path between them has length at least `m - 1`, so `m <= ecc(r) + 1` for that root. Taking the maximum over roots is exact, and summing over components is valid because we can shift each component's group range to follow the previous one, preserving every `|y - x| = 1` constraint.

## Complexity

- **Time:** $O(n(n+m))$ - one BFS per node, each scanning a whole component.
- **Space:** $O(n+m)$ - the graph, the distance array and the queue.

## Edge cases

- Isolated node: its component has depth 1, contributing one group.
- Odd cycle (e.g. a triangle): some edge fails the check and the answer is `-1`.
- Single edge: two groups.
- Several components: the per-component maxima are summed.
- `n = 1`, no edges: returns 1.
- The graph is disconnected but bipartite: the check never rejects it, and each part contributes independently.
