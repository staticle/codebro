Insert a full row of nodes with value `val` at a given depth of a binary tree, where the root is at depth 1. Every node at depth `depth - 1` gets two new children of value `val`; the old left subtree becomes the left child of the new left node, and the old right subtree becomes the right child of the new right node. For `depth == 1` there is no parent level, so a new root is created instead. The tree can have `10^4` nodes and depth up to `10^4`. The naive traps are inserting at nodes of depth `depth` instead of `depth - 1`, forgetting the root special case, and continuing to recurse below the insertion point after the row has been added.

## Approach

Handle `depth == 1` separately, then run a depth-tracked DFS:

- If `depth == 1`, return a new node with value `val` whose left child is the old root (its right child stays null).
- Otherwise call `dfs(root, 1)`.
- In `dfs(node, d)`: return if `node` is null. If `d == depth - 1`, replace the children: new left = `Node(val, left = node.left)`, new right = `Node(val, right = node.right)`, then return without descending.
- Otherwise recurse into both children with `d + 1`.
- Return the original root.

```text
if depth == 1:
    return Node(val, left = root)
dfs(node, d):
    if node is null: return
    if d == depth - 1:
        node.left  = Node(val, left  = node.left)
        node.right = Node(val, right = node.right)
        return
    dfs(node.left,  d + 1)
    dfs(node.right, d + 1)
dfs(root, 1)
return root
```

The wrapper constructor detail is the subtle part: the new left node's right child must be null (the old left subtree goes on its left), and the new right node's left child must be null (the old right subtree goes on its right). Getting this backwards reorders entire subtrees.

The invariant is that `dfs` is called on nodes at depth `d`, and after it returns, the subtree below depth `depth - 1` has exactly one extra level of `val` nodes while everything deeper is preserved. Nodes above the insertion level are untouched, and a node at depth `depth - 1` hands its two subtrees to the new children, so no node is lost. When `depth` exceeds the tree height by one, leaves receive new children; when it is 1, the separate branch is necessary because no depth-0 node exists to host the new row.

## Complexity

- **Time:** `O(N)` in the worst case, visiting each node above the insertion level once, where `N` is the node count.
- **Space:** `O(h)` recursion stack for tree height `h`, up to `O(N)` for a skewed tree.

## Edge cases

- `depth == 1`: new root, old tree as its left child, right child null.
- `depth == 2`: every child of the root is wrapped.
- `depth == tree depth + 1`: new leaves are added below all existing leaves.
- A node with only one child: the new left wraps the existing left, the new right gets the existing right (possibly null).
- A single-node tree: works at any allowed depth.
- Deep skewed tree: recursion depth can reach `10^4`, so an iterative traversal is safer in stack-limited environments.
- Negative `val`: no special handling, it is just a value.
