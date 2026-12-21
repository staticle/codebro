Given the root of a binary search tree and a node `p` in it, return the in-order successor of `p` - the node with the smallest key greater than `p.val` - or null if none exists. The BST ordering is the constraint that matters. The naive trap is a full in-order traversal, which is `O(n)` and throws away the ordering. A second trap is assuming the successor is the leftmost node of `p`'s right subtree: that is only true when a right subtree exists; otherwise the successor is an ancestor, possibly a distant one.

## Approach

Walk down from the root, keeping a candidate answer. At each node:

- If `root.val > p.val`, this node is a successor candidate; record it and go left, because a smaller valid successor might live in the left subtree.
- Otherwise `root.val <= p.val`, so this node and its entire left subtree cannot be the successor; go right.

Return the recorded candidate when the walk falls off the tree.

```text
ans = null
while root != null:
    if root.val > p.val:
        ans = root
        root = root.left
    else:
        root = root.right
return ans
```

The invariant is that `ans` is the smallest node with a key greater than `p.val` seen so far, and every unvisited node that could beat it lies in the current subtree. Moving left after recording a larger node preserves this: the node itself remains the best candidate, and its left subtree may hold something smaller but still larger than `p`. Moving right after a node that is not larger is safe because the BST property puts only larger keys there. When the walk ends, no unvisited node could improve `ans`, so it is the true successor - or null if no larger key exists.

## Complexity

- **Time:** `O(h)` where `h` is the tree height - one step per level, `O(log n)` when balanced, `O(n)` for a skewed tree.
- **Space:** `O(1)` - only two node references, no recursion or stack.

## Edge cases

- `p` is the maximum: the walk never records anything after the last larger candidate is exhausted; returns null.
- `p` has a right subtree: the walk descends it and finds its leftmost node, exactly the next key.
- `p` is a leaf with no larger ancestor: returns null.
- `p` is the root: handled like any other node, going left or right from the top.
- Single-node tree where `p` is that node: returns null.
- A degenerate (linked-list-shaped) BST still works, just in `O(n)` time.
- Values are unique per the constraints, so strict `>` is unambiguous.
