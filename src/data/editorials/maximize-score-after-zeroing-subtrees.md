The tree is rooted at 0, and every non-leaf node applies its operation exactly once: `op = 0` allows zeroing at most one child subtree, `op = 1` requires zeroing exactly one. We want the maximum remaining sum of scores, and scores may be negative. With `n` up to $10^5$, enumerating orders or global choices is hopeless; the choices inside a subtree do not affect anything outside it, which is exactly a tree DP.

## Approach

Process the tree bottom-up. Let `dfs(u)` be the maximum total score of subtree `u` after all operations inside it are performed optimally. A leaf simply returns `score[u]`. For an internal node, first take the best value of every child: `tot = score[u] + sum(dfs(v))`, and let `mn` be the smallest child value.

If `op[u] = 0`, zeroing a child subtree replaces its contribution by 0, so the best optional choice gains `-min(0, mn)`: zero the smallest child only if it is negative. If `op[u] = 1`, one child must be zeroed, so the gain is `-mn` regardless of sign. Build the children lists from `parent` and return `dfs(0)`.

```text
build children lists from parent
dfs(u):
    if children[u] is empty: return score[u]
    tot = score[u]; mn = +infinity
    for v in children[u]:
        t = dfs(v)
        tot += t
        mn = min(mn, t)
    if op[u] == 0: return tot - min(0, mn)
    return tot - mn
return dfs(0)
```

The invariant is that `dfs(u)` is optimal for the subtree. Children are independent, so their optimal values can be combined; the only interaction is that `u` may erase one child's entire contribution, and choosing the smallest one maximizes what remains. Performing children before their parent is a legal order, so the DP value is achievable.

## Complexity

- **Time:** `O(n)` - each node and edge is visited once.
- **Space:** `O(n)` for children lists and the DFS stack.

## Edge cases

- `n = 1`: the root is a leaf, so the answer is `score[0]` even when `op[0] = 1`.
- Negative scores: `op = 0` erases a child only when it helps; `op = 1` must erase one even if all are positive.
- A node with one child and `op = 1`: that child is always erased.
- A deep chain: recursion depth can reach `n`, so an iterative post-order (or a raised recursion limit) is needed in practice.
