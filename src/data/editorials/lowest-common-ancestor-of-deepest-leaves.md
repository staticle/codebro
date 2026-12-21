Given a binary tree, return the lowest common ancestor of all of its deepest leaves. The naive route finds the maximum depth, collects every leaf at that depth, then climbs ancestors or answers repeated LCA queries - several passes and extra bookkeeping. The tree can be handled in one pass if each subtree reports both its answer and its height.

## The key observation

For any subtree, define `(lca, depth)`: the LCA of the deepest leaves inside that subtree, and the depth of those leaves relative to the subtree root. At a node, the two children's deepest leaves may sit at different depths - then the deeper side wins and the answer is that child's - or at equal depths, in which case the node itself is the LCA of both sides. A leaf is the base case: both children are empty and equal, so it returns itself at depth 1.

## Approach

- `dfs(node)` returns a pair; for `null`, `(null, 0)`.
- Recurse left and right.
- If `left.depth > right.depth`, return `(left.lca, left.depth + 1)`.
- If `right.depth` is larger, return `(right.lca, right.depth + 1)`.
- On a tie, return `(node, depth + 1)` - the node unifies both sides.
- Return `dfs(root).lca`.

```text
dfs(node):
    if node == null: return (null, 0)
    (ln, ld) = dfs(node.left)
    (rn, rd) = dfs(node.right)
    if ld > rd: return (ln, ld + 1)
    if rd > ld: return (rn, rd + 1)
    return (node, ld + 1)
return dfs(root).node
```

By induction, `dfs(v)` returns the LCA of `v`'s deepest leaves and their depth below `v`. If one child is deeper, every deepest leaf lies in that child, so its LCA is correct and the depth grows by one. If the depths are equal, the deepest leaves split across both children (or both are empty), and the LCA of two sets living in disjoint subtrees is exactly `v`. The root call therefore yields the global answer.

## Complexity

- **Time:** `O(n)` - one post-order visit per node.
- **Space:** `O(h)` - recursion depth, `O(n)` in the worst case for a skewed tree; the returned pairs are constant size.

## Edge cases

- A single node returns itself.
- When there is only one deepest leaf, its LCA is that leaf.
- `root = [0,1,3,null,2]` returns the deepest leaf 2.
- A tie at the root means the root is returned.
- Node values are unique in the constraints, but the algorithm never reads them, so it would work without that guarantee.
