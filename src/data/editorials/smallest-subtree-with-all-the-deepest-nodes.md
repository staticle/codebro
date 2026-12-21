The deepest nodes of a tree are the nodes of maximum depth, and the answer is the smallest subtree containing all of them - equivalently, the lowest common ancestor of all deepest nodes. The naive route is multi-pass: find the maximum depth, collect every deepest node, then fold an LCA over the list. It is correct but easy to get subtly wrong, and it invites the classic confusion between "a node whose subtree contains all deepest nodes" and "a node that is itself deepest" - the answer is usually neither a leaf nor the root. One post-order pass can return the subtree and its depth together.

## Approach

Define `dfs(node)` returning a pair `(subtree, depth)`: the smallest subtree inside `node`'s subtree that contains all deepest nodes of that subtree, and the height of `node`'s subtree. For a null child, return `(null, 0)`.

At a node, solve both children first. If the left depth is greater, every deepest node of this subtree lies on the left, so the answer is the left pair's subtree with depth increased by one; symmetrically for the right. If the depths are equal, deepest nodes exist on both sides (or the node is a leaf), and any subtree containing all of them must contain this node, so return `(node, depth + 1)`. The root call's subtree is the answer.

```text
dfs(node) -> (subtree, depth):
    if node == null: return (null, 0)
    (ln, ld) = dfs(node.left)
    (rn, rd) = dfs(node.right)
    if ld > rd: return (ln, ld + 1)
    if rd > ld: return (rn, rd + 1)
    return (node, ld + 1)

return dfs(root).subtree
```

Inductively, the pair returned for a node is correct for its subtree. Equal child heights mean the deepest nodes are split across two different child subtrees, so the current node is the lowest common ancestor of all of them and no smaller subtree works. Unequal heights mean the shorter side contains no deepest node, so the answer lies entirely in the taller side; adding one accounts for the edge to the current node. A single child is just the unequal case against a null child of depth 0, so chains fall out naturally.

## Complexity

- **Time:** `O(n)` - each node is visited once and the work per node is constant.
- **Space:** `O(h)` recursion stack, `O(n)` in the worst case of a skewed tree.

## Edge cases

- Single node: returns that node; it is the only and deepest node.
- Left- or right-skewed chain: returns the deepest leaf.
- Perfectly balanced tree: both sides tie at every level, so the root is returned.
- A node with one child: the child side wins the depth comparison.
- `[0,1,3,null,2]`: the deepest node is `2`, and its own subtree is smallest.
