Each key in the BST must become the original key plus the sum of every key greater than it. The BST property means the sorted values are available for free via in-order traversal, and the naive approach - traverse in order, collect values, compute suffix sums, then write them back - works but needs an extra array and a second pass. The trap is forgetting that "greater" is with respect to values, which the BST already orders.

## The key observation

A reverse in-order traversal (right subtree, node, left subtree) visits the keys in **descending** order. At the moment we visit a node, every key greater than it has already been visited, so a single running total is exactly the greater-key sum we need.

## Approach

Keep one accumulator `s`, initially zero, and recurse:

- Recurse into the right subtree.
- `s += root.val`, then set `root.val = s`.
- Recurse into the left subtree.
- Return the same root (the tree is transformed in place).

```text
s = 0

dfs(node):
    if node is null: return
    dfs(node.right)
    s = s + node.val
    node.val = s
    dfs(node.left)

convertBST(root):
    dfs(root)
    return root
```

Invariant at the start of `dfs(node)`: `s` is the sum of the original values of all nodes visited so far, and those are exactly the nodes with keys greater than `node.val` (plus nothing else). Updating `node.val` to `node.val + s` implements the definition, and then adding it to `s` restores the invariant for the left subtree, all of whose keys are smaller. Because the traversal of a BST in reverse in-order is strictly decreasing (values are unique), no greater key is ever missed and no smaller key is ever included.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` recursion stack for height `h`, `O(n)` in the worst case of a chain, `O(log n)` for a balanced tree.

## Edge cases

- Empty tree: `dfs(null)` returns immediately, `null` is returned.
- Single node: it becomes itself plus zero, unchanged.
- `[0, null, 1]`: the root becomes `1`, the right child stays `1`.
- Negative values: the greater sum can be negative, e.g. a lone `-5` stays `-5`; a root `-2` with right child `3` becomes `1`.
- A left-only chain: reverse in-order still processes ancestors before descendants.
- Large trees: the maximum transformed value is bounded by `n * 10^4 = 10^8`, which fits a 32-bit integer.
