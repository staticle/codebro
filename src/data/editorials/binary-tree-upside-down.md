Turn a binary tree upside down: the leftmost node becomes the new root, each old parent becomes the right child of its old left child, and each old right child becomes the left child of that same node. The input guarantee - every right node has a sibling and no children - means the tree is a left spine with right-side leaves, so the transformation is a chain rewiring, not an arbitrary tree rotation. There are at most 10 nodes.

The naive trap is rewiring top-down. Once you set `root.left.right = root` you overwrite the pointer you still need to descend, and clearing pointers in the wrong order creates a cycle.

## Approach

Recurse to the bottom of the left spine first, then rewire on the way back up. Base case: a null node, or a node without a left child, is the new root of its subtree and is returned unchanged. Otherwise transform `root.left` recursively; it returns the new root `newRoot`, which is the leftmost node. Then, at the current level:

- The old left child becomes the parent of the old root: its `right` is the old root.
- Its `left` becomes the old root's right child.
- The old root's `left` and `right` are set to null.

```text
def upsideDown(root):
    if root == null or root.left == null:
        return root
    newRoot = upsideDown(root.left)
    root.left.right = root
    root.left.left = root.right
    root.left = null
    root.right = null
    return newRoot
```

For `[1,2,3,4,5]`: the recursion bottoms out at `4`. At `2`, `4.right = 2` and `4.left = 5`. At `1`, `2.right = 1` and `2.left = 3`. The result is `[4,5,2,null,null,3,1]`.

The C reference performs the same rewiring iteratively with three pointers: save `next = curr.left`, point `curr.left` at the previous right child, carry the old right child in `temp`, point `curr.right` at `prev`, then advance. Both versions are `O(n)` and differ only in how they hold the pending links.

Correctness: by induction on the left spine. The base case is a single node (or empty), already correct. Assume the recursive call correctly transforms the subtree rooted at `root.left` and returns its leftmost node. The specification says the old left child becomes the parent, the old root its right child, and the old right child its left child - exactly the three assignments above. Nulling the old root's pointers removes its stale links to the already-moved children, preventing cycles. The returned `newRoot` is untouched by the rewiring, so it is the global new root.

## Complexity

- **Time:** `O(n)` - one visit per node.
- **Space:** `O(n)` recursion depth in the worst case (a pure left spine); the iterative version uses `O(1)`.

## Edge cases

- Empty tree: returns null.
- Single node: no left child, returned unchanged.
- A node with a left child but no right child: the new left child gets null as its left child.
- Right children are guaranteed leaves, so no deeper subtree is ever lost.
- Clearing `root.left` and `root.right` is required; skipping it leaves cycles.
