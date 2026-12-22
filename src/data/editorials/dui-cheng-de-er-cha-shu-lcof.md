Decide whether a binary tree is symmetric: identical to its own mirror image, meaning the left subtree mirrors the right one around the root. Up to 1000 nodes. The naive traps are comparing the two subtrees with an ordinary equality check (they are mirror images, not copies), traversing without recording nulls (so different shapes with the same in-order values look equal), and checking only the root's children instead of the full crosswise structure.

## Approach

A helper `mirror(a, b)` answers: is the subtree rooted at `b` the mirror image of the subtree rooted at `a`? Two nulls match; one null does not; different values do not; otherwise `a`'s left must mirror `b`'s right and `a`'s right must mirror `b`'s left. The answer for the tree is `mirror(root, root)`.

```text
mirror(a, b):
    if a == null and b == null: return true
    if a == null or b == null: return false
    if a.val != b.val: return false
    return mirror(a.left, b.right) and mirror(a.right, b.left)

isSymmetric(root):
    return mirror(root, root)
```

## Correctness

`mirror(a, b)` is true exactly when the two subtrees are mirror images, by induction on their heights: the base cases handle two empty trees (true) and exactly one empty (false, since a mirror of nothing is nothing); for two non-empty trees, mirroring means equal root values and `a`'s left mirroring `b`'s right while `a`'s right mirrors `b`'s left, which is precisely the recursive call. A tree is symmetric exactly when it is its own mirror, so `mirror(root, root)` decides the problem - the root trivially matches itself, and the recursion does the real work.

## Complexity

- **Time:** `O(n)` - each node appears in exactly one pair comparison per level of the paired recursion; the total number of calls is linear in the nodes.
- **Space:** `O(h)` recursion stack for height `h`, `O(n)` in the worst case.

## Edge cases

- Empty tree: `mirror(null, null)` is true - the empty tree is symmetric.
- Single node: true.
- `[1,2,2,3,4,4,3]`: true, the example.
- `[1,2,2,null,3,null,3]`: false - the null checks catch the mismatched shape even before the values do.
- Two subtrees with equal values but different shapes: false, thanks to the null-aware comparison.
- Values repeated many times: still decided by structure, not by value alone.
