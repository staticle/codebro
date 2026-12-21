Two trees are given; add one edge between any node of the first and any node of the second, and minimize the diameter of the result. Up to `10^5` nodes each, so trying all `n * m` connection pairs is out. The subtle part is that the answer can be larger than both original diameters.

## The key observation

The diameter of the merged tree is the maximum of three quantities: the diameter of tree 1, the diameter of tree 2, and the longest path crossing the new edge. A crossing path goes from some node in tree 1 through the new edge into tree 2, so its length is at most `ecc1(u) + 1 + ecc2(v)`. Every node's eccentricity is at least the tree's radius `ceil(d / 2)`, and a center attains exactly that, so connecting centers gives `ceil(d1 / 2) + ceil(d2 / 2) + 1`. Note `(d + 1) // 2 = ceil(d / 2)`.

## Approach

- Compute each diameter with two traversals: from any node find the farthest node `a`, then from `a` find the farthest distance - that is the diameter.
- Combine with `max(d1, d2, (d1 + 1) // 2 + (d2 + 1) // 2 + 1)`.

```text
farthest(src, g):
    best = (0, src)          # distance, node
    dfs(i, parent, dist):
        best = max(best, (dist, i))
        for j in g[i] if j != parent:
            dfs(j, i, dist + 1)
    dfs(src, -1, 0)
    return best

diameter(edges):
    g = adjacency of edges
    (_, a) = farthest(0, g)
    (d, _) = farthest(a, g)
    return d

d1 = diameter(edges1)
d2 = diameter(edges2)
return max(d1, d2, (d1 + 1) // 2 + (d2 + 1) // 2 + 1)
```

In a tree, a farthest node from any start is an endpoint of a diameter, so the first traversal lands on `a` and the second measures the full diameter from it. For the merge: any path either stays inside one tree or crosses the new edge once; the crossing bound is minimized by centers, and it is attainable because eccentricity at a center is exactly `ceil(d / 2)`. Hence the three-term maximum is both an upper bound and achievable.

## Complexity

- **Time:** `O(n + m)` - two traversals per tree.
- **Space:** `O(n + m)` for the adjacency lists and recursion.

## Edge cases

- Both trees are single nodes: diameters `0`, answer `1`.
- One tree a single node, the other a path of diameter `d`: the answer is `max(d, ceil(d / 2) + 1)`, which equals `d` for `d >= 3`.
- Two paths of diameter `1`: the merged tree is a 4-node path, diameter `3` - larger than either input.
- Deep paths: `10^5` recursion depth can overflow a language stack, so an iterative traversal is safer.
