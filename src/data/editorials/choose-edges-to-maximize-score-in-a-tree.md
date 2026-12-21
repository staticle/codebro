A weighted tree is given per node: `edges[i] = [parent_i, weight_i]` describes the edge from node `i` to its parent, and `edges[0] = [-1, -1]` marks the root. Choose edges so that no two share a node and the total weight is maximal; choosing nothing is allowed and scores 0, which matters because weights can be negative. The naive trap is greedily taking the heaviest edge that conflicts with nothing: one heavy edge can block two moderately heavy ones, so greedy is wrong. The local structure - every chosen set touches each node at most once - is exactly what a two-state tree DP handles.

## The key observation

For any node `v` at most one incident edge can be chosen. So the subtree result depends only on whether the edge from `v` to its parent is chosen. Define `taken(v)` as the best score in `v`'s subtree when that parent edge is chosen, and `free(v)` when it is not.

## Approach

- Build children lists `g[parent].append((child, weight))` from `edges[1:]`.
- `dfs(v)` returns the pair `(taken, free)`.
- Start with `a = b = best_gain = 0` and for each child `(c, w)` recurse to get `(x, y)`:
  - add `y` to both `a` and `b` (the child is free by default),
  - update `best_gain = max(best_gain, w + x - y)`.
- Finish with `b += best_gain` and return `(a, b)`.
- The answer is `free(root)`, the second value, since the root has no parent edge.

```text
g = children lists built from edges[1:]
dfs(v):
    a = b = t = 0
    for (c, w) in g[v]:
        x, y = dfs(c)
        a += y
        b += y
        t = max(t, x - y + w)
    b += t
    return (a, b)

return dfs(0)[1]
```

Here `x` is `taken(c)` and `y` is `free(c)`. If the parent edge is chosen, `v` is occupied, so no child edge may be chosen: `taken(v)` is the sum of `free(c)`, exactly `a`. If not, each child edge is optional, but all child edges share `v`, so at most one can be taken; taking `(v, c)` replaces `free(c)` with `w + taken(c)`, a gain of `w + x - y`. Starting `t` at 0 ignores negative gains, so `b = sum free(c) + max(0, best gain)` is optimal. This is a complete induction over the subtree, so the root's `free` value is the global answer.

## Complexity

- **Time:** `O(n)` - each node and edge is visited once.
- **Space:** `O(n)` for the children lists, the recursion stack and the returned pairs.

## Edge cases

- All weights negative: nothing is chosen and the answer is 0.
- A star: all edges share the center, so the answer is the largest weight if positive, else 0.
- A path: the DP alternates edges and handles it without special cases.
- `n = 1` (only the root): 0.
- Deep trees: use an iterative traversal or a raised recursion limit in languages with shallow stacks.
- Long paths of large weights can exceed 32 bits, so accumulate in 64-bit integers.
