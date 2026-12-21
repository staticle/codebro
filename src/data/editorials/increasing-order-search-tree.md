Given a binary search tree, rearrange it so that every node has no left child and exactly one right child, and reading the right chain gives the values in increasing order. In other words, flatten the tree into a right-going vine following inorder traversal. The naive trap is collecting the values into a list and then building a fresh tree with repeated insertion - extra memory, and $O(n^2)$ if the insertions are done naively. A BST already stores its values in sorted order; the inorder walk visits them in exactly the order the output needs, so the flattening can happen during that walk.

## Approach

- Create a dummy node and let `prev` point at it.
- Run an inorder DFS from the root: recurse left, visit, recurse right.
- On visit, attach the node as `prev.right` and clear its `left` pointer.
- Advance `prev` to the node.
- Return `dummy.right`, which is the first visited node.

```text
dummy = Node(0)
prev = dummy

dfs(node):
    if node is null: return
    dfs(node.left)
    prev.right = node
    node.left = null
    prev = node
    dfs(node.right)

dfs(root)
return dummy.right
```

The invariant is that when `dfs(node)` is entered, `prev` is the last node visited in inorder, and the chain from `dummy.right` through `prev.right` already contains every visited node in increasing order with left pointers cleared. The call visits the entire left subtree first (all smaller values), then appends `node`, which is larger than everything already appended and smaller than anything in the right subtree, then processes the right subtree. By induction the chain stays sorted and ends at `prev` after every visit. The dummy node removes the special case for the head: the original minimum becomes `dummy.right`. The right child is recursed after relinking, but `prev.right = node` only modifies the previous node, never `node.right`, so the pending traversal is untouched.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` recursion stack, where `h` is the height; `O(n)` for a degenerate tree. The rewiring itself is `O(1)` extra.

## Edge cases

- A single node: it becomes the whole chain with `left` cleared.
- An already right-skewed tree: the order is kept and only left pointers (already null) are cleared.
- A left-only chain: inorder still yields ascending order, so the chain is built from the deepest node upward.
- The dummy node's value is irrelevant; it is never returned.
