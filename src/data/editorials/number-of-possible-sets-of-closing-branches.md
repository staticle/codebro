`n` branches are connected by weighted undirected roads, and `maxDistance` is the allowed pairwise distance. Count the sets of branches to close so that every pair of remaining branches is at distance at most `maxDistance`. The saving grace is `n <= 10`: there are only `2^n <= 1024` subsets, so brute force over subsets is intended. The traps are within each subset: checking only direct roads instead of shortest paths, mishandling parallel roads, and forgetting that closing a branch also removes its roads.

## The key observation

Closing a set `C` leaves the active set `A = V \ C`, and that correspondence is a bijection, so it is equivalent to count the masks `A` of branches that remain open. For a fixed mask, keep only roads whose two endpoints are in the mask, keep the minimum weight per pair (parallel roads are allowed), and run Floyd-Warshall with intermediate vertices restricted to the mask. The mask is valid iff every pair of active branches has shortest-path distance at most `maxDistance`.

## Approach

```text
ans = 0
for mask in 0 .. 2^n - 1:
    dist = n x n matrix of infinity
    for (u, v, w) in roads:
        if u in mask and v in mask:
            dist[u][v] = min(dist[u][v], w)
            dist[v][u] = min(dist[v][u], w)
    for k in mask:
        dist[k][k] = 0
        for i, j in 0 .. n-1:
            dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
    if all active pairs i, j have dist[i][j] <= maxDistance:
        ans += 1
return ans
```

The empty mask and single-branch masks always pass - there is no pair, or only the self-distance 0 - which matches the examples where closing everything or all but one branch is valid.

Floyd's invariant gives, after processing the allowed intermediates `k`, the shortest path using only those intermediates. Roads touching a closed branch are dropped and closed vertices are never used as intermediates, so `dist[i][j]` is the true distance between remaining branches in the pruned network - exactly what the company would travel. The final check is the definition of a valid set, and each subset is counted exactly once.

## Complexity

- **Time:** `O(2^n (n^3 + E))` - at the limits, `1024 * (1000 + 1000)`.
- **Space:** `O(n^2)` for the distance matrix, plus the roads.

## Edge cases

- `n = 1`: both masks `{}` and `{0}` are valid, answer 2.
- Parallel roads of different weights: only the minimum may survive; a longer one must not overwrite it.
- A direct road longer than `maxDistance` while a detour is shorter: Floyd finds the detour, a direct-edge check would not.
- Closing a hub disconnects the rest: infinite distances fail the check.
- `maxDistance` large enough for all pairs: every mask is valid, answer `2^n`.
- No roads (only possible for `n = 1` under the reachability promise).
- A single active branch: trivially valid even with no roads.
