Given a binary search tree and `k`, return its `k`-th largest value (`k` is 1-indexed and always valid). The naive trap is collecting all values and sorting them, `O(n log n)`, or doing a full in-order walk and indexing from the end - both visit nodes that cannot matter. A reversed in-order walk visits values in descending order, so it can stop after `k` nodes.

## The key observation

For any BST node, everything in the right subtree is larger, the node comes next, and everything in the left subtree is smaller. Therefore the traversal order "right, node, left" enumerates values from largest to smallest, and the `k`-th node visited by this walk is the `k`-th largest.

## Approach

A DFS carries the remaining rank `k` as mutable state:

- Prune when the node is null or `k == 0` - once found, no smaller node can be the answer.
- Recurse right first.
- Decrement `k`; if it reaches 0, record the node's value.
- Recurse left, which is pruned immediately when `k` is already 0.

```text
dfs(node):
    if node == null or k == 0: return
    dfs(node.right)
    k -= 1
    if k == 0: ans = node.val
    dfs(node.left)

dfs(root)
return ans
```

Reverse in-order visits nodes in decreasing value order (strictly decreasing for distinct keys). The counter starts at the requested rank and is decremented exactly once per visited node, so when it hits 0 the current node is the `k`-th visited - the `k`-th largest. Pruning after that point is safe because every unvisited node is smaller than the recorded answer.

## Complexity

- **Time:** `O(h + k)` with pruning, `O(n)` worst case - each visited node does `O(1)` work, where `h` is the tree height.
- **Space:** `O(h)` recursion stack, up to `O(n)` for a skewed tree.

## Edge cases

- `k = 1`: the rightmost (maximum) node.
- `k = n`: the leftmost (minimum) node.
- Skewed tree: recursion depth `n` - use an explicit stack or an iterative walk in languages with small stacks.
- Balanced tree: `h = log n`, so the walk stays cheap.
- Empty tree is excluded by the constraint `1 <= k <= node count`.
