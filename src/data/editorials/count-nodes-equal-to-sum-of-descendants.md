Count the nodes of a binary tree whose value equals the sum of all their descendants - every node below them, on any path toward a leaf, excluding themselves. With up to 10^5 nodes and values up to 10^5, recomputing the descendant sum for each node costs O(n^2) and is the trap; another common mistake is comparing against the subtree sum, which includes the node itself.

## The key observation

A post-order DFS can return the sum of the whole subtree rooted at a node, built from its children's results in O(1). At the moment the children return, `left + right` is exactly the descendants' sum, so one comparison with the node's value decides whether to count it. The returned sum then feeds the parent. Note the sums can reach 10^10, so they need 64-bit (or BigInt) arithmetic even though every value fits in 32 bits.

## Approach

- Keep a counter `ans`.
- `dfs(node)`: if null return 0; take `l = dfs(left)` and `r = dfs(right)`; if `l + r == node.val`, increment `ans`; return `node.val + l + r`.
- Call `dfs(root)` and return `ans`.

```text
ans = 0
dfs(node):
    if node is null:
        return 0
    left = dfs(node.left)
    right = dfs(node.right)
    if left + right == node.val:
        ans += 1
    return node.val + left + right

dfs(root)
return ans
```

The invariant is that `dfs(node)` returns the sum of the values in the subtree rooted at node. Induct on height: the children return their subtree sums, so `left + right` is the sum of all descendants of node - exactly the set of nodes in the two child subtrees - and the returned `node.val + left + right` is the subtree sum. Each node is visited once, so every node satisfying the condition is counted exactly once.

## Complexity

- **Time:** `O(n)` - one visit per node.
- **Space:** `O(h)` recursion stack, `O(n)` in the worst case of a skewed tree.

## Edge cases

- A single node with value 0: descendants sum to 0, so it is counted; a single node with any other value is not.
- A leaf with value 0 is counted; other leaves are not.
- Deep skewed trees risk stack overflow with recursion in some languages.
- Large trees overflow 32-bit sums - use `long`/`BigInt`.
- Values are non-negative, so no sign subtleties.
