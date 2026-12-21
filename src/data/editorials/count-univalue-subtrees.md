Given a binary tree with up to 1000 nodes, count its uni-value subtrees: subtrees in which every node has the same value. An empty tree has none. The naive trap is to test every node by scanning its whole subtree, which is quadratic on a chain, or to count only leaves - a leaf is always uni-value, but so is any internal subtree whose children are uni-value and whose child values all equal the node's. A single postorder pass computes both the count and the property.

## Approach

`dfs(node)` returns whether the subtree rooted at `node` is uni-value, and increments a counter whenever it is.

- A null child is vacuously uni-value.
- Recurse into both children first, so all uni-value subtrees below are counted regardless of what happens at this node.
- If either child subtree is not uni-value, this subtree cannot be: return false.
- Otherwise compare the node's value with the value at each non-null child's root (a null child contributes the node's own value, so it never blocks). If all agree, increment the counter and return true; else return false.

```text
ans = 0
dfs(node):
    if node is null:
        return true
    l = dfs(node.left)
    r = dfs(node.right)
    if not l or not r:
        return false
    a = node.left is null ? node.val : node.left.val
    b = node.right is null ? node.val : node.right.val
    if a == b and b == node.val:
        ans += 1
        return true
    return false

dfs(root)
return ans
```

By induction on subtree height: the null subtree is uni-value. For a node, its subtree is uni-value exactly when both child subtrees are uni-value and every child root value equals the node's value - a null child imposes no constraint, which the `a`/`b` fallbacks encode. `dfs` returns precisely that property, and it increments the counter exactly in that case. Each uni-value subtree has a unique root, so it is counted exactly once. The early `false` return is safe for the count because the children were already fully traversed before it.

## Complexity

- **Time:** `O(n)` - each node is visited once, with constant work per visit.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height - `O(log n)` when balanced and `O(n)` on a chain.

## Edge cases

- Empty tree: `dfs(null)` returns true but the counter is untouched, so the answer is `0`.
- Single node: one uni-value subtree.
- All values equal: every subtree qualifies, so the answer is `n`.
- Two uni-value children with different values: the node's subtree is not counted, though the children's subtrees already were.
- A node with one null child: the existing child's value is compared against the node, and the missing side never blocks.
- Negative values: only equality matters, so they are handled like any other value.
