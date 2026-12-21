Insert a value into a binary search tree and return the root of the resulting tree. Any valid BST is accepted, and the value is guaranteed not to be present already. The constraint that matters is the ordering invariant: everything in a left subtree is smaller than its parent and everything in a right subtree is larger, so the insertion point is uniquely determined by comparisons. The naive trap is rebuilding or rebalancing the tree unnecessarily, forgetting the empty-tree case, or descending on the wrong side when `val` is larger than the current node.

## Approach

The reference solution is a recursive descent that returns the (possibly new) subtree root.

1. If `root` is null, return a new node holding `val`. This is the base case and also handles the empty tree.
2. If `val < root.val`, recurse into the left subtree and assign the result back to `root.left`.
3. Otherwise recurse into the right subtree and assign it to `root.right`.
4. Return `root`, so every caller reattaches the unchanged-or-updated subtree and the original root is returned at the top.

```text
insert(root, val):
    if root == null:
        return new Node(val)
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root
```

The invariant is the standard BST property: along the descent, `val` always lies within the open range allowed for the current subtree, so going left or right never violates the ordering. When a null child is reached, that slot is exactly where `val` belongs, and attaching a leaf there keeps every ancestor's invariant intact. Since the value is guaranteed absent, the `else` branch is unambiguous - no equality case needs handling. The iterative equivalent walks with a pointer until the matching null child, remembers the parent, and attaches the new node, returning the original root (or the new node if the tree was empty).

## Complexity

- **Time:** $O(h)$ where `h` is the tree height - one comparison and one descent per level; $O(\log n)$ when balanced, $O(n)$ in the worst case.
- **Space:** $O(h)$ for the recursion stack; the iterative version uses $O(1)$ extra space.

## Edge cases

- Empty tree: the new node becomes the root.
- `val` smaller than every node: it becomes the leftmost leaf.
- `val` larger than every node: it becomes the rightmost leaf.
- A completely skewed tree of up to $10^4$ nodes: recursion depth equals `n`, so the iterative form is safer in languages with small stacks.
- Duplicate values cannot occur, so no tie-breaking rule is needed.
