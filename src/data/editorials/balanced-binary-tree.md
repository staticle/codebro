Decide whether a binary tree is height-balanced: for every node, the heights of its left and right subtrees differ by at most one. Up to 5000 nodes.

The naive trap is the literal definition - a `height` helper called once per node. Each height computation walks a whole subtree, so the total is `O(n^2)`, and a long chain is the worst case. The fix is to compute heights once, bottom-up, and let a sentinel carry failure upward instead of re-checking ancestors.

## Approach

1. `height(u)` returns the real height when the subtree at `u` is balanced, and `-1` otherwise.
2. Null returns `0`.
3. Recurse into both children: `l = height(left)`, `r = height(right)`.
4. If `l == -1` or `r == -1` or `|l - r| > 1`, return `-1`.
5. Otherwise return `1 + max(l, r)`.
6. `isBalanced(root)` is simply `height(root) != -1`.

```text
height(u):
    if u == null: return 0
    l = height(u.left)
    r = height(u.right)
    if l == -1 or r == -1 or abs(l - r) > 1: return -1
    return 1 + max(l, r)

return height(root) != -1
```

Invariant: `height(u)` returns the true height of the subtree at `u` if that subtree is balanced, and `-1` otherwise. By induction: if a child returned `-1`, some descendant is unbalanced, so the subtree at `u` is too. If both heights are real but differ by more than one, `u` itself violates the condition. Otherwise `u` is balanced exactly when both children were, and its height is one plus the taller child. The root call therefore answers the question for the whole tree.

## Complexity

- **Time:** `O(n)` - each node is visited exactly once, and no height is ever recomputed.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height - `O(n)` in the worst case (a chain), `O(log n)` when balanced.

## Edge cases

- Empty tree: true (height 0).
- Single node: true.
- A chain of three nodes: false at the root, since the subtree heights are 0 and 2.
- A violation deep in the tree: `-1` propagates to the root, so it is caught without checking the ancestors separately.
