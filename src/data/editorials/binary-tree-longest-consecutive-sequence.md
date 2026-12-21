Given a binary tree, find the longest path where values increase by exactly one from parent to child. The path may start at any node and never goes upward. With up to 30,000 nodes, checking every starting node with a fresh walk would be `O(n^2)` in a degenerate tree. The naive trap is to only consider paths that start at the root, or to mix directions - a path is a single downward chain, not a connected subtree.

## Approach

One post-order DFS suffices. For each node, compute the longest consecutive run that starts at that node and goes down into its subtree. A child can extend the run only if `child.val == node.val + 1`; otherwise the best run through that child restarts at length 1 (the node itself).

```text
dfs(node):
    if node == null: return 0
    l = dfs(node.left) + 1
    r = dfs(node.right) + 1
    if node.left != null and node.left.val != node.val + 1: l = 1
    if node.right != null and node.right.val != node.val + 1: r = 1
    best = max(l, r)
    ans = max(ans, best)
    return best
```

The return value is the longest consecutive run starting at `node`; `ans` records the maximum over every node, and the recursion visits every node exactly once. When a child is `null`, `dfs` returns 0 and the `+ 1` gives 1, the correct run length of a leaf.

The invariant is proved by induction on the subtree: `dfs(node)` returns the length of the longest path starting at `node` with values increasing by one. If the left child continues the sequence, any such path through the left side has length `dfs(left) + 1`; if not, the only consecutive run starting at `node` and entering the left subtree is `node` alone, length 1. The same holds on the right, and a path can use at most one child, so their maximum is correct. Every consecutive path has a unique topmost node, where it is counted by `ans`, so the global maximum is found.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` for the recursion stack, `O(n)` in the worst case of a skewed tree.

## Edge cases

- A single node: returns 1.
- Values that decrease or stay equal: no continuation, so each run restarts at 1.
- Duplicate values: `child.val - node.val` is 0, not 1, so the run breaks.
- Negative values: only differences matter.
- A long chain on one side only: the other side returns 1 and the maximum picks the chain.
