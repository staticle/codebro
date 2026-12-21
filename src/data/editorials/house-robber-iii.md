Houses form a binary tree, and robbing a node forbids robbing its children; maximize the loot. Two naive traps: summing alternate levels, which fails whenever skipping a level pays better, and the direct recurrence `rob(root) = max(root.val + rob(grandchildren), rob(children))`, which recomputes the same subtrees exponentially often.

## Approach

A post-order DFS returns two numbers for each node: `rob`, the best loot if this node is robbed, and `skip`, the best if it is not. A null node returns `(0, 0)`. At a node:

- If robbed, neither child may be robbed: `rob = node.val + left.skip + right.skip`.
- If skipped, each child is free to choose: `skip = max(left.rob, left.skip) + max(right.rob, right.skip)`.

Return the pair and take the maximum at the root. Computing both states together means each node is visited exactly once, with no repeated work.

```text
dfs(node):
    if node == null:
        return (0, 0)
    l = dfs(node.left)
    r = dfs(node.right)
    rob  = node.val + l.skip + r.skip
    skip = max(l.rob, l.skip) + max(r.rob, r.skip)
    return (rob, skip)

return max(dfs(root))
```

For every node, any valid plan either robs it or does not - an exhaustive, disjoint split. If it robs, the children must be skipped, and the optimal continuation is each child's optimal skip plan. If it does not, the children are independent, so each contributes its better state. By induction on height, both returned values are optimal for their case, and the maximum at the root is the global answer.

## Complexity

- **Time:** `O(n)` - each node does constant work.
- **Space:** `O(h)` - recursion stack for height `h`, up to `n` on a chain.

## Edge cases

- A single node: returns its value.
- All values zero: returns `0`.
- A chain: reduces exactly to House Robber I along it.
- A perfectly balanced tree: often the best plan mixes levels, which the pair handles.
- `null` root: the base case returns `0`, though the constraints guarantee at least one node.
