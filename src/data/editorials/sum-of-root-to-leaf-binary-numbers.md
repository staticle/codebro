Each root-to-leaf path in a binary tree of 0/1 nodes spells a binary number, most significant bit first, and we sum those numbers. The naive trap is to build the bit string for every path and parse it afterwards: `O(n * depth)` allocation and repeated conversions. A subtler trap is misidentifying leaves - a node is a leaf only when both children are missing.

## Approach

One pre-order DFS carrying the value built so far.

- At a node, shift the carried value left by one and OR in the node's bit: `x = (x << 1) | val`. That appends the bit exactly as binary notation does.
- If the node has no left and no right child, the path ends here: return `x`.
- Otherwise return the recursive results of both children summed, treating a missing child as 0.

The reference detects the leaf with `left == right` (both null); a node with exactly one child is not a leaf, and the missing side contributes 0.

```text
dfs(node, x):
    if node is null:
        return 0
    x = (x << 1) | node.val
    if node.left is null and node.right is null:
        return x
    return dfs(node.left, x) + dfs(node.right, x)

return dfs(root, 0)
```

Invariant: at entry, `x` is the value of the path from the root to the parent of `node` - 0 for the root, the empty path. After the shift-or, `x` is the value of the path ending at `node`, because appending a bit `b` maps value `x` to `2x + b`. At a leaf the invariant says `x` is precisely that path's number, and the recursion sums these over all leaves exactly once; null children contribute 0 and change nothing.

## Complexity

- **Time:** `O(n)` - every node is visited once.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height (`h <= n`, and up to 1000 here).

## Edge cases

- Single node `[0]`: returns 0.
- Single node `[1]`: returns 1.
- All-zero tree: returns 0.
- A node with one child: not a leaf, so the value is passed on rather than counted.
- Deep skew tree of 1000 nodes: recursion depth is the height, and the promised 32-bit answer means `int` never overflows.
