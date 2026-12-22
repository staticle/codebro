Return the depth of a binary tree - the number of nodes on the longest root-to-leaf path - for a tree of at most 10,000 nodes. The same task as LeetCode 104 on the main site, and the definition is the one to watch: a single-node tree has depth 1, so this counts nodes, not edges. A level-order traversal counting layers works too, but the reference is the simplest possible recursion: the depth of a tree is one plus the depth of its deeper subtree. The traps are the off-by-one between nodes and edges, and the recursion depth on a degenerate tree.

## Approach

`maxDepth(root)`:

- `null` has depth 0.
- Otherwise the answer is `1 + max(maxDepth(root.left), maxDepth(root.right))`: the root contributes one level, and the longest path continues into whichever subtree is deeper.

```text
max_depth(node):
    if node is null: return 0
    return 1 + max(max_depth(node.left), max_depth(node.right))
```

The invariant is that `max_depth(node)` returns the number of nodes on the longest downward path starting at `node`. For a leaf both children are `null`, so it returns 1, which is right. For an internal node, any longest path through it uses the root and then a longest path of one of its subtrees, so the maximum over the two recursive values is exact - this is structural induction on the tree. A BFS that counts levels is equivalent and uses a queue instead of the call stack, at the cost of holding a whole level.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` call stack, where `h` is the height: `O(log n)` when balanced, `O(n)` in the worst case.

## Edge cases

- Empty tree: returns 0.
- A single node: returns 1.
- An unbalanced tree, e.g. a root whose left subtree is a long chain and whose right child is a leaf: the deeper side wins, so the leaf does not cap the answer.
- A completely skewed chain of 10,000 nodes: the answer is 10,000, and the recursion is 10,000 calls deep - fine in the reference languages, but an iterative BFS is the safe alternative if the stack is small.
- Balanced tree: `O(log n)` depth, no risk.
- The function only reads the tree; no node is modified.
