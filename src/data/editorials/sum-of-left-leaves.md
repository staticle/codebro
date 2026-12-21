Sum the values of all leaves that are the left child of their parent. The naive trap is summing every leaf - forgetting the "left child" condition - or checking only the root's left child. A leaf is a node with no children; it qualifies only if its parent reached it through the left pointer.

## Approach

Traverse recursively from each parent's perspective:

1. A null node contributes 0.
2. Recurse into the right child unconditionally: a right child is never a left leaf, but its subtree may contain some.
3. If the left child exists: when it is a leaf (both of its children null), add its value; otherwise recurse into it.

```text
sum(node):
    if node == null: return 0
    total = sum(node.right)
    if node.left != null:
        if node.left.left == null and node.left.right == null:
            total += node.left.val
        else:
            total += sum(node.left)
    return total
```

The reference Java solution tests `root.left.left == root.left.right`, a compact null-safe way of saying both children are null: in a well-formed tree the two references are equal exactly when both are null.

Every left leaf has a unique parent and is reached through that parent's left pointer, so it is counted exactly once - the argument is an induction on tree height. At a node, left leaves in the right subtree are counted by the recursive call; for the left child, either it is itself a leaf and is added, or it is internal and its subtree is searched. A node that is not a left child is never added directly, because the right call only searches deeper. Hence the total is exactly the sum over left leaves.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height: `O(log n)` when balanced, `O(n)` for a chain.

## Edge cases

- Single node: 0, since the root is nobody's left child.
- An internal left child is not added; its descendants are searched instead (e.g. the 15 under 20 in the example).
- Negative values are added as-is.
- Only a right child: that subtree contributes 0 unless it contains deeper left leaves.
- Empty tree: 0, although the constraints guarantee at least one node.
