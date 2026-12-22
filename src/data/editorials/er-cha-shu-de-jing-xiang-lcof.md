Invert a binary tree: every node's left and right subtrees exchange places, all the way down, so the result is the tree's mirror image. Up to 1000 nodes. The naive trap is a swap done carelessly - overwrite one child before saving the other and an entire subtree is lost. Forgetting the empty tree, or recursing into the original children after swapping (and thereby double-processing one side), are the other classic slips.

## Approach

Recursive preorder: at each node, swap the two child pointers, then recurse into both children (which are now the swapped ones), and return the node. The base case is a null node, returned unchanged.

```text
mirror(node):
    if node == null: return null
    node.left, node.right = node.right, node.left
    mirror(node.left)
    mirror(node.right)
    return node
```

## Correctness

By induction on the height of the tree. A null tree is its own mirror. For a node with subtrees `L` and `R`, the mirror image is the node with the mirror of `R` on the left and the mirror of `L` on the right. After the swap the children are `R` and `L`, and the recursive calls replace each by its mirror in place, so the node ends up exactly in that configuration. The swap before the recursion is safe because both child pointers are still reachable through the node - the two assignments exchange them without losing either subtree. Each node is visited once and its children exchanged exactly once, so the process terminates with the correct mirror.

## Complexity

- **Time:** `O(n)` - constant work per node, each node reached once.
- **Space:** `O(h)` recursion stack, `O(n)` worst case for a skewed tree, `O(log n)` when balanced.

## Edge cases

- Empty tree: returns null.
- Single node: both recursive calls return null, the swap is a no-op.
- Already mirror-symmetric tree: still inverted correctly - each pair is exchanged, so a symmetric tree maps to itself.
- Duplicate values: irrelevant, only links are moved, never values.
- Deeply skewed tree: recursion depth equals the height; 1000 nodes stays within the default stack in the supported languages.
- The returned root is the same node object, mutated - callers that need the original tree must copy it first.
