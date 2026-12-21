A special binary tree numbers its `n` nodes `1..n` and its leaves, in order, are `b_1 < ... < b_k`. Each leaf `b_i` has `b_{i+1}` as its right child (wrapping to `b_1`) and `b_{i-1}` as its left child (wrapping to `b_k`), so the leaves form a circular doubly linked list and the structure is a graph with cycles. Return the height of the tree: the length of the longest path from the root to any other node. The naive trap is a plain DFS - it loops forever in the leaf cycle - while a visited-set search for the longest simple path is both wrong-headed and exponential in general.

## The key observation

The leaf links are the only cycles, and each is mutual: if leaf `u`'s right child is `v`, then `v`'s left child is `u` (consecutive leaves point at each other from opposite sides), and similarly for `u`'s left child. So when standing at `u`, an edge to child `v` is a back link exactly when `v`'s opposite pointer points at `u`: check `v.right == u` before descending left, and `v.left == u` before descending right. Real tree edges never satisfy this, because a child's right/left pointer is its own child or a leaf sibling, never its parent.

## Approach

- DFS from the root carrying a depth `d` (root depth 0), updating `ans = max(ans, d)` at every node.
- Recurse into `left` only if it exists and `left.right != node`.
- Recurse into `right` only if it exists and `right.left != node`.
- Return `ans`.

```text
dfs(node, d):
    ans = max(ans, d)
    if node.left != null and node.left.right != node:
        dfs(node.left, d + 1)
    if node.right != null and node.right.left != node:
        dfs(node.right, d + 1)

ans = 0
dfs(root, 0)
return ans
```

After pruning, every remaining edge is a real parent-child edge, so the traversal is an ordinary tree walk: each node is reached exactly once, by induction on its depth, and `d` at that moment is its tree depth. The two pointer checks remove exactly one direction of each mutual leaf link, which is what turns the cyclic graph into the tree. Hence `ans`, the maximum depth over all visited nodes, is the height measured in edges.

## Complexity

- **Time:** $O(n)$ - each node is visited once.
- **Space:** $O(h)$ recursion stack, $O(n)$ in the worst case for a skewed tree.

## Edge cases

- A single leaf (`k = 1`): its left and right children are itself, so both checks prune and it is treated as a leaf.
- `n = 2`: root plus one child, height `1`.
- A node with only one child: the missing side is simply skipped.
- Deeply skewed trees: recursion depth can reach $10^4$; an explicit stack avoids any stack limit.
- The height counts edges, not nodes - the examples confirm it is the level difference.
