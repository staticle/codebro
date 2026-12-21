A perfect binary subtree has all leaves on the same level and every internal node with two children. We need the `k`-th largest node count among all perfect subtrees. Checking each node independently - verify perfection, then count nodes - costs `O(n^2)` on a skewed tree, and `n` is up to 2000. A single post-order pass that returns each subtree's size, or a failure marker, does it in one traversal.

## The key observation

A subtree is perfect exactly when both of its children are perfect and have the same size. Equal size matters: two perfect subtrees with the same node count have the same height (`2^h - 1`), so the parent is perfect too. If either child fails, or the sizes differ, the parent fails as well. The empty child counts as a perfect subtree of size 0, so a leaf is perfect with size 1.

## Approach

`dfs(node)` returns the node count when the subtree is perfect and `-1` otherwise, appending every successful size to a list. A `null` child returns 0. At each node recurse left and right; if either result is negative or they differ, return `-1`. Otherwise the subtree is perfect with `l + r + 1` nodes - record it and return it. Afterwards, if fewer than `k` sizes were collected return `-1`; otherwise sort descending and take index `k - 1`.

```text
sizes = []
dfs(node):
    if node == null: return 0
    l = dfs(node.left)
    r = dfs(node.right)
    if l < 0 or r < 0 or l != r: return -1
    size = l + r + 1
    sizes.append(size)
    return size

dfs(root)
if len(sizes) < k: return -1
sort sizes descending
return sizes[k - 1]
```

By induction on the subtree, `dfs` returns `-1` exactly for non-perfect subtrees and the exact node count otherwise: the base cases are the empty tree (0) and leaves (1), and the recursive rule above is precisely the definition of perfectness. Every perfect subtree is therefore recorded exactly once, at its root, and the sorted list gives the `k`-th largest size.

## Complexity

- **Time:** `O(n log n)` - the traversal is `O(n)`, the sort dominates; a selection algorithm would make it `O(n)`.
- **Space:** `O(n)` for the sizes and `O(h)` recursion stack.

## Edge cases

- One node: only size 1 exists; `k = 1` returns 1, larger `k` returns -1.
- A chain: only leaves are perfect, so many sizes of 1.
- Equal sizes from different subtrees are kept with multiplicity.
- `k` larger than the number of perfect subtrees returns -1.
- Deep trees (up to 2000 nodes) can exhaust a small recursion limit.
