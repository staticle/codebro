We are given the root of a valid BST and a key, and must remove the node holding the key - if it exists - returning the possibly new root. The BST ordering must survive, and the tree may be empty. The naive trap is to unlink the found node and promote one child arbitrarily: when both children exist, the promoted subtree can contain values on the wrong side of the parent, silently breaking the ordering. Rebuilding the tree around the key is another overreaction. The follow-up asks for `O(height)`, which points at one root-to-node walk plus a local repair.

## Approach

Descend using the BST property: at each node compare `key` with the node's value and recurse into the matching side, reassigning the returned subtree to that child. Nodes off the search path are untouched.

At the node to delete there are three cases, handled by the Java and C references:

- No left child: its right child (possibly null) replaces it.
- No right child: its left child replaces it.
- Two children: find the leftmost node of the right subtree - the in-order successor - attach the deleted node's left subtree as the successor's left child, then return the right subtree as the new subtree root.

The Rust reference reaches the same result differently: it copies the successor's value into the node and recursively deletes the successor from the right subtree.

```text
delete(root, key):
    if root is null: return null
    if key < root.val:
        root.left = delete(root.left, key)
        return root
    if key > root.val:
        root.right = delete(root.right, key)
        return root
    if root.left is null: return root.right
    if root.right is null: return root.left
    succ = leftmost(root.right)
    succ.left = root.left
    return root.right
```

The search step only descends where the BST property says the key can live, so if the key exists it is found. The zero- and one-child splices keep every remaining value in its original in-order position. In the two-child case, the successor `s` is the minimum of the right subtree, so `s` exceeds every value in the left subtree and precedes the rest of the right subtree; since `s` is leftmost it has no left child, so hanging the left subtree there is valid. The resulting in-order walk is the old one with the deleted node removed - still sorted, with one fewer node.

## Complexity

- **Time:** `O(h)` - the search plus the successor walk, each bounded by the height.
- **Space:** `O(h)` recursion stack.

## Edge cases

- Empty tree, or a key that is absent: the structure comes back unchanged.
- Deleting a leaf: both children are null, so null is returned.
- Deleting the root with exactly one child: that child becomes the new root.
- Deleting the root with two children: the right subtree root becomes the new root.
- A fully skewed tree has `h = n`, so recursion reaches `10^4` frames.
- Values are guaranteed unique, so there is no ambiguity about which node to delete.
