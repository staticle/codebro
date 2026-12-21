Find the minimum depth: the number of nodes on the shortest path from the root down to the nearest leaf. A leaf has no children. Up to 10^5 nodes.

The naive trap is applying `1 + min(minDepth(left), minDepth(right))` blindly. A missing child contributes depth 0, so a node with exactly one child reports depth 1 - but it is not a leaf, and the path must end at a leaf. The missing side has to be ignored, not minimized against.

## Approach

1. Null returns `0`.
2. If the left child is null, the only way down is the right side: `1 + minDepth(right)`.
3. If the right child is null: `1 + minDepth(left)`.
4. With both children present: `1 + min(minDepth(left), minDepth(right))`.

```text
minDepth(u):
    if u == null: return 0
    if u.left == null: return 1 + minDepth(u.right)
    if u.right == null: return 1 + minDepth(u.left)
    return 1 + min(minDepth(u.left), minDepth(u.right))
```

Invariant: `minDepth(u)` equals the node count of the shortest path from `u` down to a leaf, and 0 for null. A node with no children is a leaf - either single-child branch computes `1 + 0 = 1`. With only a right child, every downward path must pass through it, so the shortest is `1 + minDepth(right)`, symmetrically for the left. With both children, a shortest path picks the shorter side and adds the node itself. Induction on subtree height gives the result for the root.

## Complexity

- **Time:** `O(n)` worst case - a full traversal may be needed when the shortest leaf is far right.
- **Space:** `O(h)` recursion depth, `O(n)` for a chain. A BFS that stops at the first leaf can be faster on average and uses `O(w)` queue space, but the reference is the DFS above.

## Edge cases

- Empty tree: 0.
- Single node: 1.
- A one-child chain like `[2,null,3,null,4,null,5,null,6]`: 5, the trap case where naive `min` would say 1 at each single-child node.
- A root whose only child is a leaf: 2.
