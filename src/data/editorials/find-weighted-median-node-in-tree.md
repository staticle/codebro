A weighted tree rooted at node 0 is given as `n - 1` edges, and each query `[u, v]` asks for the first node `x` on the walk from `u` to `v` whose distance from `u` is at least half the path's total weight `W`. Path weights can reach `10^14` (`n`, queries `10^5`; weights `10^9`), so sums need 64-bit integers. Avoid halving: compare `2 * d >= W`, since `W / 2` rounds an odd `W` down and breaks the threshold. Walking each path node by node is `O(n q)` - the naive trap. Weighted distance is monotone along a path, so binary lifting finds the median in `O(log n)`.

## The key observation

The path `u -> v` splits at the LCA `x` into `u -> x` and `x -> v`. Distance from `u` only grows along the walk, so we want the first node with `2 * dist(u, node) >= W`. Upward, that is the parent of the last ancestor still below the threshold; downward, the highest node still at or above it. Both are "last ancestor satisfying a monotone predicate" - a `2^j`-ancestor jump table plus weighted distances.

## Approach

1. Root the tree at 0 with BFS, recording `p[]`, `depth[]` and weighted `dist[]`, then fill `up[j][i]`, the `2^j`-th ancestor of `i`.
2. Per query, find `x = LCA(u, v)`, then `W = dist[u] + dist[v] - 2 * dist[x]`.
3. If `u == v`, answer `u`.
4. If `2 * (dist[u] - dist[x]) >= W`, the median lies on `u -> x`: lift `cur` from `u` while the jump target stays at depth at least `depth[x]` and below the threshold; answer `p[cur]`.
5. Otherwise it lies on `x -> v`: lift `cur` from `v` while the target is strictly below `x` and at or above the threshold; answer `cur`.

```text
root the tree at 0: p, depth, dist, up[0..LOG-1]
for each query (u, v):
    x = lca(u, v); W = dist[u] + dist[v] - 2 * dist[x]
    if u == v: answer u; continue
    if 2 * (dist[u] - dist[x]) >= W:          # median on u -> x
        cur = u
        for j = LOG-1 down to 0:
            k = up[j][cur]
            if depth[k] >= depth[x] and 2 * (dist[u] - dist[k]) < W: cur = k
        answer p[cur]
    else:                                    # median on x -> v
        cur = v
        for j = LOG-1 down to 0:
            k = up[j][cur]
            if depth[k] > depth[x] and 2 * (dist[u] + dist[k] - 2 * dist[x]) >= W: cur = k
        answer cur
```

First branch: the loop keeps `cur` an ancestor of `u`, no higher than `x`, with `2 * (dist[u] - dist[cur]) < W`, taking every jump that preserves it; no ancestor from `cur` to `x` satisfies it, so `p[cur]` is the first node from `u` reaching the threshold. Second branch: the loop keeps a node strictly below `x` at or past the threshold and climbs as far as possible, so `cur` is the highest such node - and `x` itself is below the threshold there, so that is the first on the walk. The LCA split covers the path exactly once, and doubled distances keep odd-`W` comparisons exact.

## Complexity

- **Time:** `O((n + q) log n)` - one `O(n log n)` build and `O(log n)` per query.
- **Space:** `O(n log n)` for the jump table plus `O(n)` for depth and distance.

## Edge cases

- `u == v`: answer `u`, not `p[u]`.
- Median right after `u`: the first branch stops immediately and returns `p[u]`.
- Median is the LCA: the first branch handles it, as the LCA satisfies the threshold.
- Deep chains: BFS avoids recursion, but a recursive jump table would overflow in some languages.
- Large weights: `dist` reaches `10^14`; 32-bit sums overflow.
- Ties (`2 * d == W`) count as reaching the half point: `>=` decides, `<` climbs.
