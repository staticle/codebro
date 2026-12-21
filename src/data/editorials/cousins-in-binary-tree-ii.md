Each node is replaced by the sum of its cousins' original values, where cousins share a depth but not a parent. The tree can hold $10^5$ nodes, so recomputing a node's cousin sum by walking its whole level costs $O(n \cdot \text{height})$ and collapses on a wide level. The reframing that removes the level walk is local: at depth $d$, a node's cousins are the entire level sum minus the children of that node's parent - the node itself and its siblings. Level sums are collected once, and a second pass rewrites values.

## Approach

The first DFS accumulates `level[d]`, the sum of the original values at depth `d`. The root then becomes `0` (it has no cousins), and a second DFS rewrites children: for a node at depth `d` whose children hold `l` and `r`, both children receive `level[d + 1] - (l + r)`, the level total minus their whole sibling group, before recursing. A missing child contributes `0` and is never visited. Grandchildren still hold original values when read, because a node is overwritten by its parent immediately before that parent recurses into it.

```text
level = dynamic array

dfs_sum(node, d):
    if node is null: return
    level[d] += node.val
    dfs_sum(node.left, d + 1)
    dfs_sum(node.right, d + 1)

dfs_rewrite(node, d):
    siblingSum = value(node.left) + value(node.right)   # 0 for a missing child
    if node.left:
        node.left.val = level[d + 1] - siblingSum
        dfs_rewrite(node.left, d + 1)
    if node.right:
        node.right.val = level[d + 1] - siblingSum
        dfs_rewrite(node.right, d + 1)

dfs_sum(root, 0)
root.val = 0
dfs_rewrite(root, 0)
return root
```

The invariant is that when `dfs_rewrite` enters a node at depth `d`, every node at depth at most `d` already holds its final value, every node deeper still holds its original value, and `level[]` holds original level sums throughout. For a child at depth `d + 1`, the only nodes at that depth which are not cousins are the children of this parent, whose original sum is exactly `siblingSum`. So `level[d + 1] - siblingSum` is the cousin sum. The assignment happens before recursion, and the child's descendants are untouched, so the invariant carries one level down. The root is handled separately with `0`.

## Complexity

- **Time:** `O(n)` - every node is visited twice.
- **Space:** `O(n)` for `level` in the worst case (one level can hold about `n/2` nodes), plus `O(h)` recursion stack.

## Edge cases

- A single node: the root becomes `0`.
- A node with only one child: `siblingSum` is that child's value, so the child receives `level - itself = 0`, which is right because it has no cousins.
- Empty child slots count as `0` and are never recursed into.
- A skewed tree: every level has one node, so every result is `0`.
- Values are at most $10^5 \cdot 10^4 = 10^9$, which fits a 32-bit signed integer; use a 64-bit accumulator if either bound grows.
- Both children must use the same original `siblingSum`; reading one after overwriting the other would be wrong, which the order above avoids.
