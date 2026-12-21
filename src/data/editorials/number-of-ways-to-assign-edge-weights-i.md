The tree is rooted at 1. Pick any node at maximum depth, assign every edge on the path from the root to it a weight of 1 or 2, and count assignments whose total cost is odd, modulo `10^9 + 7`. The naive trap is enumerating the `2^d` assignments, or building a full tree DP before noticing that every maximum-depth node has the same depth and that only parity matters.

## The key observation

A weight of 2 is even, so the cost's parity equals the parity of the number of edges assigned weight 1. With `d` edges there are `2^d` assignments, and exactly half of them contain an odd number of 1s - flipping the first edge's weight pairs every odd assignment with an even one. Hence the answer is `2^(d-1)`, independent of which maximum-depth node is chosen.

## Approach

Build an adjacency list, find the maximum depth with a DFS from node 1 (`max(dfs(child) + 1)` over children, 0 at a leaf), and return `2^(d-1) mod 1e9+7` with fast exponentiation. JavaScript's reference uses BigInt because two residues near `10^9` multiply past `2^53`.

```text
g = adjacency list of the edges
dfs(i, parent):
    best = 0
    for j in g[i]:
        if j != parent:
            best = max(best, dfs(j, i) + 1)
    return best

d = dfs(1, 0)
return pow_mod(2, d - 1, 1_000_000_007)

pow_mod(a, e, mod):
    res = 1
    while e > 0:
        if e is odd: res = res * a % mod
        a = a * a % mod
        e = e / 2
    return res
```

`dfs(i, parent)` returns the maximum number of edges from `i` down into its subtree - by induction, a deepest node below `i` is reached through one of its children at `1 +` that child's depth, and a leaf has depth 0. So `d` is the maximum depth, and the path to any deepest node has exactly `d` edges. The parity argument then counts the assignments: each assignment is a binary string of length `d`, and complementing the first bit is a bijection between odd and even weight strings, giving `2^(d-1)`. Fast exponentiation computes the power modulo correctly by the invariant that `res * a^e` equals the original power throughout.

## Complexity

- **Time:** `O(n)` for the DFS plus `O(log n)` for the power.
- **Space:** `O(n)` for the adjacency list and the recursion stack (which can be `O(n)` for a path-shaped tree).

## Edge cases

- Two nodes: `d = 1`, one valid assignment (weight 1).
- Path of three nodes: `d = 2`, answer 2.
- Star: `d = 1`, answer 1.
- Several maximum-depth nodes: all have depth `d`, so the choice does not matter.
- `d >= 1` always, since `n >= 2`; the exponent `d - 1` is never negative.
- Large depth: modular exponentiation keeps the result in range.
