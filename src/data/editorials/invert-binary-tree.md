Mirror a binary tree: at every node the left and right subtrees exchange places. With at most 100 nodes, any traversal is fast enough, so the difficulty is only in getting the pointer manipulation right. The naive trap is swapping the children first and then recursing into them - which can work if done carefully, but a common bug is saving one child, overwriting it, and losing the other subtree; forgetting the empty-tree case is the other classic slip.

## Approach

The reference solution is postorder recursion. For an empty node, return null. Otherwise invert the left subtree, invert the right subtree, then assign the inverted right result to `left` and the inverted left result to `right`, and return the node. Inverting the children before swapping means the two returned roots are complete mirrored subtrees, so the assignment is just one exchange.

```text
invert(root):
    if root is null:
        return null
    l = invert(root.left)
    r = invert(root.right)
    root.left = r
    root.right = l
    return root
```

Why is this correct? By induction on height: the empty tree is its own mirror; for a non-empty tree, a mirror image is the root with the mirrored right subtree on the left and the mirrored left subtree on the right, which is exactly what the recursive calls return and the swap installs. Every node is visited once, so the process terminates.

## Complexity

- **Time:** $O(n)$ - constant work per node, and each node is reached once.
- **Space:** $O(h)$ recursion stack, $O(n)$ in the worst case for a skewed tree and $O(\log n)$ when balanced.

## Edge cases

- Empty tree: returns null unchanged.
- Single node: both recursive calls return null, the swap is a no-op.
- Already symmetric tree: still inverted correctly, since each pair is exchanged.
- Duplicate values: irrelevant, only links are moved.
- Deeply skewed tree: recursion depth equals the height; the constraint of 100 nodes keeps it safe.
