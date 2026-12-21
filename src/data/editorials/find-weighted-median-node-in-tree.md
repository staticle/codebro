A weighted tree rooted at node 0 is given as `n - 1` edges, and each query `[u, v]` asks for the first node `x` on the walk from `u` to `v` where the sum of edge weights from `u` to `x` is at least half of the total weight of the `u`-`v` path. With `n` and the number of queries up to `10^5` and edge weights up to `10^9`, a path weight can reach about `10^14`, so every sum needs 64-bit integers. Halving is best avoided entirely: compare `2 * d >= W` instead of `d >= W / 2`, because `W` may be odd and integer division would round it down. Walking each path node by node is `O(n)` per query, and `O(n q)` is the naive trap; the weighted distance along a path is monotone, so the median is a threshold that binary lifting can locate in `O(log n)`.

## The key observation

The path `u -> v` splits at the LCA `x` into an upward chain `u -> x` and a downward chain `x -> v`. Distance from `u` only grows along the walk, so we want the first node with `2 * dist(u, node) >= W`. On the upward chain that is the parent of the last ancestor still below the threshold; on the downward chain it is the highest node still at or above the threshold. Both are "last ancestor satisfying a monotone predicate", exactly what a jump table of `2^j`-th ancestors plus a weighted-distance array solves.

## Approach

1. Root the tree at 0 with BFS, recording `p[]`, `depth[]` and weighted `dist[]` from the root, then fill `up[j][i]`, the `2^j`-th ancestor of `i`.
2. Per query, find `x = LCA(u, v)` by lifting the deeper node to equal depth and then jumping while the ancestors differ. Set `W = dist[u] + dist[v] - 2 * dist[x]`.
3. If `u == v`, the answer is `u`.
4. If `2 * (dist[u] - dist[x]) >= W`, the median lies on `u -> x`: start at `cur = u` and lift it toward `x` while the jump target stays at depth at least `depth[x]` and is still below the threshold. The answer is `p[cur]`.
5. Otherwise it lies on `x -> v`: start at `cur = v` and lift while the target is strictly below `x` and still at or above the threshold. The answer is `cur`.

```text
root the tree at 0: parent p, depth, dist, up[0..LOG-1]
for each query (u, v):
    x = lca(u, v)
    W = dist[u] + dist[v] - 2 * dist[x]
    if u == v: answer u; continue
    if 2 * (dist[u] - dist[x]) >= W:          # median on u -> x
        cur = u
        for j = LOG-1 down to 0:
            k = up[j][cur]
            if depth[k] >= depth[x] and 2 * (dist[u] - dist[k]) < W:
                cur = k
        answer p[cur]
    else:                                     # median on x -> v
        cur = v
        for j = LOG-1 down to 0:
            k = up[j][cur]
            if depth[k] > depth[x] and
               2 * (dist[u] + dist[k] - 2 * dist[x]) >= W:
                cur = k
        answer cur
```

In the first branch the loop keeps `cur` an ancestor of `u`, no higher than `x`, with `2 * (dist[u] - dist[cur]) < W`, and takes every jump that preserves this, so afterwards no ancestor from `cur` up to `x` satisfies it: `p[cur]` is the first node from `u` reaching the threshold. In the second branch the loop keeps a node strictly below `x` that is at or past the threshold and climbs as far as possible, so `cur` is the highest such node - and since `x` itself is below the threshold in this branch, that is exactly the first one on the walk. The LCA split covers the path exactly once, and using doubled distances keeps the comparison exact for odd `W`.

## Complexity

- **Time:** `O((n + q) log n)` - one `O(n log n)` jump-table build and `O(log n)` per query.
- **Space:** `O(n log n)` for the jump table plus `O(n)` for depth and distance.

## Edge cases

- `u == v`: the path weight is 0 and the answer is `u` (special-cased, since `p[u]` would be wrong).
- The median is the node right after `u`: the first branch stops immediately and returns `p[u]`.
- The median is the LCA: the first branch handles it because the LCA satisfies the threshold there.
- Deep chains: recursion depth is avoided by the BFS build, but the recursive jump table would overflow in some languages.
- Large weights: `dist` reaches `10^14`, so 32-bit sums overflow.
- Ties (`2 * d == W`) count as reaching the half point, handled by `>=` in the decision and `<` in the climb.
