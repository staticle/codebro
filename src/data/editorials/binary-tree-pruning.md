Given a binary tree whose values are only `0` or `1`, remove every subtree that contains no `1`, and return the resulting root. The tree has at most 200 nodes, so any linear traversal is plenty. The naive trap is deciding top-down: a node with value `0` may still have a `1` deep in its subtree, so it cannot be dropped before its descendants have been processed. Checking only immediate children is equally wrong - a zero child with a one grandchild must stay. The decision is inherently bottom-up.

## Approach

The reference solution is a post-order recursion that returns the pruned subtree.

1. If the node is null, return null.
2. Recursively prune the left and right subtrees and assign the results back to the node's children.
3. After that, if the node's value is `0` and both children are now null, return null - the whole subtree was zeros.
4. Otherwise return the node itself.

```text
prune(node):
    if node is null:
        return null
    node.left = prune(node.left)
    node.right = prune(node.right)
    if node.val == 0 and node.left is null and node.right is null:
        return null
    return node
```

## Correctness

The invariant is: `prune(node)` returns the pruned version of the original subtree - it keeps exactly those nodes that are `1` or have a `1` somewhere below them - preserving the original parent/child structure among kept nodes. The proof is by induction on height. Assume both recursive calls satisfy the invariant for the children. A node is kept when its value is `1` (it contains a one trivially) or when at least one pruned child survives (so a one lies below it); it is dropped exactly when it is `0` and both children are gone, which is exactly the case where no one exists in the subtree. Since children are attached before the test, the returned tree is the correct pruned subtree. Applying this at the root removes all zero-only subtrees, and if the root is dropped the result is the empty tree.

## Complexity

- **Time:** `O(n)` - each node is visited once with constant work, where `n` is the number of nodes.
- **Space:** `O(h)` recursion stack for tree height `h`; in the worst case (a chain) `h = n <= 200`, otherwise `O(log n)` for a balanced tree. No extra data structures.

## Edge cases

- Root is `0` with no one below: returns null (the empty tree).
- Root is `0` but has a `1` descendant: the root is kept because a child survives.
- All zeros: every node is pruned, result is null.
- All ones: nothing is removed, the tree is unchanged.
- A `1` leaf is never removed.
- A zero node with one surviving child stays; only two null children trigger removal.
- Single node `0` returns null; single node `1` returns it.
