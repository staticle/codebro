Distance is the number of edges between the nodes holding values `p` and `q`. The naive trap is a BFS from `p` for every query, or storing the path to the root for each node - both work but waste time and memory. In a tree the path from `p` to `q` passes through their lowest common ancestor, so the answer is the sum of two root-to-node distances measured from that ancestor.

## Approach

- `lca(root, p, q)`: if the node is null or its value is `p` or `q`, return it. Recurse into both children; if one side returns null, return the other, and if both are non-null the current node is the LCA.
- `dfs(root, v)`: distance from `root` to the node holding `v`, or `-1` if absent. Null returns `-1`, a matching value returns `0`, otherwise `1 + max(left, right)` where a `-1` branch is ignored.
- Return `dfs(lca(root, p, q), p) + dfs(lca(root, p, q), q)`.

```text
lca(node, p, q):
    if node == null or node.val in {p, q}: return node
    left = lca(node.left, p, q)
    right = lca(node.right, p, q)
    if left == null: return right
    if right == null: return left
    return node

dist(node, v):
    if node == null: return -1
    if node.val == v: return 0
    left = dist(node.left, v)
    right = dist(node.right, v)
    if left == -1 and right == -1: return -1
    return 1 + max(left, right)

g = lca(root, p, q)
return dist(g, p) + dist(g, q)
```

The unique `p`-`q` path is the concatenation of the `p`-LCA and LCA-`q` paths, so its length is the sum of the two distances. `dist` computes each exactly: it walks upward one edge per level and follows the only branch containing the target. The `lca` recursion is the standard one - if `p` and `q` lie in different subtrees, or one is the current node, the current node is the lowest common ancestor; if both lie in one subtree, the other side returns null and the non-null result propagates upward. Values are unique, so returning early on a value match is unambiguous.

## Complexity

- **Time:** `O(n)` - the LCA search and the two distance searches each visit at most every node.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height (up to `n` for a skewed tree).

## Edge cases

- `p == q`: the LCA is that node and both distances are 0.
- One value is an ancestor of the other: the LCA is the ancestor and one distance is 0.
- `p` or `q` is the root: the LCA is the root.
- A completely skewed tree: recursion depth reaches `10^4`.
- Values up to `10^9` are compared as values, never used as array indices.
