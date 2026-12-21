Each edge of a tree gets weight 1 or 2, and for every query we count how many weight assignments make the path cost odd, modulo 10^9+7. Paths can reach 10^5 edges with 10^5 queries, so enumerating the 2^d assignments per query is hopeless. The trap is to think the count depends on the actual weights; only parity matters, and it makes the count a power of two that depends solely on the path length.

## The key observation

A weight is either odd (1) or even (2), so the path cost is odd exactly when an odd number of its edges carry weight 1. For a path with d ≥ 1 edges, exactly half of the 2^d assignments have an odd number of odd weights - flipping the weight of any single edge pairs every even sum with an odd one - so the answer is 2^(d-1). A path with d = 0 has cost 0 and no valid assignment at all.

The problem therefore reduces to computing d for each query, which is the classic LCA distance `d = depth[u] + depth[v] - 2 * depth[lca(u, v)]`.

## Approach

- Root the tree at node 1 and run a BFS/DFS to record each node's parent `p`, its `depth`, and a binary-lifting table `f[i][j]` = the 2^j-th ancestor of i.
- Precompute `pow2[d] = 2^d mod (10^9 + 7)` up to n.
- For each query, lift the deeper endpoint up to the other's depth, then climb both pointers from the highest bit down while their ancestors still differ.
- If the pointers differ afterwards, the LCA is the parent of one of them; then compute `d = depth[u] + depth[v] - 2 * depth[lca]`.
- Return 0 when d = 0, otherwise `pow2[d - 1]`.

```text
build g from edges
BFS from 1: p[child] = node, depth[child] = depth[node] + 1
f[i][0] = p[i]; f[i][j] = f[ f[i][j-1] ][j-1]

pow2[0] = 1
for i in 1..n-1: pow2[i] = pow2[i-1] * 2 mod 1e9+7

for (u, v) in queries:
    x, y = u, v
    if depth[x] < depth[y]: swap x, y
    for j from high bit down:
        if depth[x] - depth[y] >= 2^j: x = f[x][j]
    for j from high bit down:
        if f[x][j] != f[y][j]: x, y = f[x][j], f[y][j]
    if x != y: x = p[x]
    d = depth[u] + depth[v] - 2 * depth[x]
    ans.push(d == 0 ? 0 : pow2[d-1])
```

The lifting invariant is that `f[i][j]` is exactly 2^j edges above i, which holds because 2^j = 2^(j-1) + 2^(j-1). After equalizing depths both pointers sit at the same depth, and the second loop leaves them as the highest pair of children of the LCA, so one parent step reaches it. The distance formula counts the edges on each root path and removes the twice-counted shared part, so d is exactly the path length - and the parity argument gives 2^(d-1) odd-cost assignments for d ≥ 1, with d = 0 handled separately.

## Complexity

- **Time:** `O(n log n + q log n)` - one log-factor table build and one log-factor climb per query.
- **Space:** `O(n log n)` for the lifting table, plus `O(n)` for the tree, depths and powers.

## Edge cases

- `u == v`: the path is empty, answer 0.
- Path of one edge: 2^0 = 1.
- Path of two edges: 2 (weights (1,2) or (2,1)).
- Long paths: the modulo is mandatory.
- The root as an endpoint: its parent is 0 and `f[1][j]` stays 0, which the loops handle.
