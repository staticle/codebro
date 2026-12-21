A tree on `n` nodes is rooted at 0, and a node is good when all of its child subtrees have the same size; count the good nodes. `n` reaches 1e5, so the trap is recomputing subtree sizes per node - walking each subtree for every candidate is quadratic on a path or a star. A single post-order traversal computes every subtree size bottom-up, and the comparison can happen on the way back up.

## The key observation

Whether a node is good depends only on the sizes of its children's subtrees, and those sizes are exactly what a DFS returns. A leaf has no children, so the condition is vacuous and it is good. The root has no parent, so the traversal must be told the parent to avoid walking back up the tree.

## Approach

Build an adjacency list from `edges`. Then `dfs(a, parent)` returns the size of the subtree at `a`: start with `cnt = 1` for `a` itself, keep `pre = -1` for the first child's size and `ok = 1`, and for every neighbor `b != parent` recurse, add the returned size to `cnt`, and compare it with `pre` - the first child sets `pre`, any mismatch clears `ok`. After the loop add `ok` to the global answer and return `cnt`. Call `dfs(0, -1)` and return the accumulated answer.

```text
ans = 0
dfs(a, parent):
    pre = -1; cnt = 1; ok = 1
    for b in g[a]:
        if b != parent:
            cur = dfs(b, a)
            cnt += cur
            if pre == -1: pre = cur
            elif pre != cur: ok = 0
    ans += ok
    return cnt
dfs(0, -1)
return ans
```

By induction on the tree, `dfs(a, parent)` returns `1` plus the sum of the sizes of the subtrees at `a`'s children (the parent side excluded), which is exactly the size of `a`'s subtree in the rooted tree. During the same loop `ok` stays 1 exactly when every child subtree size equals the first one, which is the definition of a good node, so `ans` counts each good node exactly once. The parent check means every node is entered exactly once.

## Complexity

- **Time:** `O(n)` - each node and edge is processed once.
- **Space:** `O(n)` for the adjacency list plus `O(n)` for the recursion stack in the worst case (a path).

## Edge cases

- `n = 2`: both nodes are good.
- A path: every node has at most one child, so all are good.
- A star: the root sees equal leaves and is good, and each leaf is good - all `n`.
- A node with exactly one child is always good.
- A path of 1e5 nodes needs an increased recursion limit or an explicit stack in languages with shallow recursion.
