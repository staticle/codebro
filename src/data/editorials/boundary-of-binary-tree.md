The boundary of a binary tree is the root, followed by the left boundary, the leaves from left to right, and the right boundary in reverse order. The left boundary starts at the root's left child and prefers left children, falling back to right children, stopping before any leaf; the right boundary mirrors this on the right side, and a node with no children is never part of either boundary. With up to $10^4$ nodes, a linear traversal is required. The naive trap is a single preorder pass that tries to classify nodes by position: it typically double-counts leaves (once in a boundary and once in the leaf list) or emits the right boundary top-down instead of bottom-up.

## Approach

Collect the three pieces separately, exactly as the definition describes, then concatenate. Add the root first; if the root is itself a leaf, return it immediately, since otherwise the leaf traversal would add it a second time.

A single depth-first helper takes an output list and a mode. In left-boundary mode, add a node only when it is not a leaf, then descend into the left child if it exists, otherwise the right. In leaf mode, add the node when it has no children, otherwise recurse left then right - preorder visits leaves in left-to-right order. In right-boundary mode, add a non-leaf node and descend into the right child if it exists, otherwise the left; the list is reversed before being appended.

```text
ans = [root.val]
if root.left == null and root.right == null:
    return ans
left, leaves, right = [], [], []
dfs(left, root.left, LEFT)
dfs(leaves, root, LEAVES)
dfs(right, root.right, RIGHT)
ans = ans + left + leaves + reverse(right)
return ans

dfs(out, node, mode):
    if node == null: return
    if mode == LEFT:
        if node is not a leaf:
            out.add(node.val)
            dfs(out, node.left if node.left else node.right, LEFT)
    else if mode == LEAVES:
        if node is a leaf: out.add(node.val)
        else: dfs(out, node.left, LEAVES); dfs(out, node.right, LEAVES)
    else:
        if node is not a leaf:
            out.add(node.val)
            dfs(out, node.right if node.right else node.left, RIGHT)
```

The leaf test is simply `node.left == node.right` - both children are null - which also makes the early return for a single-node tree correct.

Each mode is correct by construction against its definition: the left mode follows the unique path that prefers left children and excludes the terminal leaf; the leaf mode is a preorder restricted to leaves, which is left-to-right; the right mode is its mirror and reversing it gives bottom-up order. The three lists are disjoint because boundaries exclude leaves and the root is handled separately, so concatenation yields exactly the boundary once each.

## Complexity

- **Time:** `O(n)` - each node is visited by at most one traversal, since the three modes descend disjoint subtrees.
- **Space:** `O(h)` recursion stack, `O(n)` for the output; `h` can be `n` in a skewed tree.

## Edge cases

- A single node: returns `[root.val]` immediately.
- The root has no left child: the left boundary is empty.
- The root has no right child: the right boundary is empty.
- A skewed tree: the boundary follows the only child at each level, and the single leaf is emitted by the leaf pass.
- Repeated values are fine - the answer is a list of values, not nodes.
- The leftmost leaf is excluded from the left boundary but included in the leaves.
