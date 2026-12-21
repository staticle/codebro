Given a binary tree and a limit, delete every node for which all root-to-leaf paths passing through it sum to strictly less than the limit, and return the resulting root. Two things make this subtle: a node's fate depends on the best completion below it, not on the path sum alone, and deleting children can turn a node into a leaf that must itself be reconsidered. Values can be negative, so a deeply negative descendant can rescue a path that looked hopeless.

## Approach

A post-order DFS carrying the remaining budget:

1. `dfs(node, rem)` returns the pruned subtree, or `null` if nothing under `node` is worth keeping.
2. If `node` is `null`, return `null`.
3. Subtract the node's value: `rem -= node.val`.
4. If the node is a leaf in the original tree (checked before recursing), keep it when `rem <= 0` (the path sum reached the limit) and drop it otherwise.
5. Otherwise recurse into both children with the updated `rem`, and assign the results back.
6. If both children came back `null`, every path through the node ends at a pruned leaf, so return `null`. Otherwise return the node.

```text
dfs(node, rem):
    if node is null:
        return null
    rem -= node.val
    if node.left is null and node.right is null:
        return node if rem <= 0 else null
    node.left  = dfs(node.left,  rem)
    node.right = dfs(node.right, rem)
    if node.left is null and node.right is null:
        return null
    return node

return dfs(root, limit)
```

`rem` is the amount still needed: a path through the node is sufficient exactly when `limit - path_sum <= 0` at its leaf. The invariant is that `dfs(node, rem)` returns a tree containing exactly the nodes that lie on some root-to-leaf path whose full sum reaches the limit, and `null` when no such path exists. The leaf case is exact by the definition. For an internal node, every path through it continues into the left or right subtree, so it is sufficient iff at least one child returns non-null - which is why only the both-children-null case deletes it. The leaf check uses the original children, before pruning, so a node with children is never judged as a leaf prematurely.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` recursion stack, up to `O(n)` for a skewed tree.

## Edge cases

- A single node: it is a leaf, kept iff `val >= limit`.
- Negative values deep in the tree: they can make a path sufficient even when the prefix was below the limit.
- `limit` very negative: almost everything survives.
- Both children pruned: the parent is removed as well, cascading upward; the root itself can become `null`.
- One child pruned: the node survives with the other child.
