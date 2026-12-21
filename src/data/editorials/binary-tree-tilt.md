Given the root of a binary tree, return the sum of every node's tilt, where a node's tilt is the absolute difference between the sum of its left subtree and the sum of its right subtree; a missing child contributes `0`. There can be `10^4` nodes and values may be negative, so subtree sums can be negative even though a tilt is never. The naive trap is the literal definition: call a `subtreeSum` helper once per node, which revisits whole subtrees and becomes `O(n^2)` on a chain. One post-order traversal can return the subtree sum while accumulating the tilt on the way up.

## Approach

1. `dfs(u)` returns the sum of all values in the subtree rooted at `u`.
2. If `u` is null, return `0`.
3. Recurse: `l = dfs(u.left)`, `r = dfs(u.right)`.
4. Add `|l - r|` to a running total - that is exactly `u`'s tilt.
5. Return `l + r + u.val`, the subtree sum including `u`.
6. `findTilt` runs `dfs(root)` and returns the accumulated total.

```text
total = 0

dfs(u):
    if u == null:
        return 0
    l = dfs(u.left)
    r = dfs(u.right)
    total += abs(l - r)
    return l + r + u.val

findTilt(root):
    dfs(root)
    return total
```

By induction, `dfs(u)` returns the true sum of the subtree at `u`, and after the call the total has grown by exactly the tilts of all nodes in that subtree. For null there is no node and the sum is zero. For a real node, the children's calls return their true sums, so `|l - r|` is precisely `u`'s tilt and is added once; the returned `l + r + u.val` is the subtree sum, and the children's tilts were already accounted for. At the root, the total is therefore the sum of all tilts.

## Complexity

- **Time:** `O(n)` - each node is visited exactly once.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height: `O(n)` worst case for a chain, `O(log n)` when balanced.

## Edge cases

- Empty tree: no nodes, so `0`.
- Single node: tilt `0`.
- Negative values: sums may be negative, but the absolute difference is still the tilt - e.g. left sum `-3`, right sum `2` gives `5`.
- A chain: each node has one child, so its tilt is the absolute child sum; the traversal stays linear.
- All zeros: every tilt is `0`.
