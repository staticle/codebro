Given the root of a maximum binary tree built from an array `a` - each subtree's root is the largest value in that subtree, the left child comes from the prefix before it and the right child from the suffix - and a value `val`, return the maximum tree for `a` with `val` appended at the end. Values are unique and there are at most 100 nodes. The naive trap is rebuilding from scratch: recover `a` with an in-order traversal, append `val`, and rerun the Cartesian-tree construction. That works, but it ignores that appending one element disturbs only one path. Treating the tree as a binary search tree and inserting by value is also wrong - a maximum tree is not a BST.

## The key observation

Appending `val` at the end means every existing element comes before it. In the recursive construction, the root is the maximum of its segment. If `val` exceeds the current root's value, `val` is the maximum of the whole segment and, being last, becomes the new root with the entire old tree as its left child and nothing on the right. Otherwise the old root stays, and `val` must land in the right subtree, because it belongs after the old root in the array. So the work follows the right spine only.

## Approach

1. Call `insert(root, val)`.
2. If `root` is null or `root.val < val`, return a new node holding `val`, with `root` as its left child and null as its right child.
3. Otherwise recurse on the right child, store the result back in `root.right`, and return `root`.

```text
insertIntoMaxTree(root, val):
    if root == null or root.val < val:
        return Node(val, left = root, right = null)
    root.right = insertIntoMaxTree(root.right, val)
    return root
```

The correctness claim is that for any segment `S` with maximum tree `T`, `insert(T, val)` is the maximum tree of `S + [val]`, proved by induction on `S`. For the empty segment, `T` is null and the result is the single node `val`. Otherwise let `m` be the maximum of `S`, at the root. If `val > m`, then `val` is the maximum of `S + [val]` and it sits at the end, so the new root is `val`, its left part is all of `S`, and its right part is empty - exactly step 2. If `val < m`, then `m` remains the root; the left part of the array is unchanged, while `val` was appended to the right part, so by induction the right subtree becomes the maximum tree of that right part plus `val`, and the left subtree stays. Uniqueness of values rules out equality.

## Complexity

- **Time:** `O(h)` where `h` is the tree height - the recursion follows one path; worst case `O(n)` for a right spine.
- **Space:** `O(h)` recursion stack.

## Edge cases

- `val` larger than every node: new root, old tree entirely on the left.
- `val` smaller than every node: walks to the rightmost null and becomes that leaf.
- A single node: either it becomes the left child of the new root or gets a right child.
- A node with no right child: the recursive call hits null and attaches `val` directly.
- `val` between two spine values: inserted where the next node is null or smaller.
