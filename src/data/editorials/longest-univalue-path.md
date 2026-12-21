Given a binary tree, find the longest path in which every node has the same value, and return its length in edges - not nodes. The path may start and end anywhere; it need not pass through the root and need not go downward. The naive traps are measuring in nodes (off by one), considering only root-to-leaf paths, and checking every path separately, which is quadratic on a chain. One postorder pass is enough.

## Approach

`dfs(node)` returns the longest downward same-value chain starting at `node`, in edges, and updates a global answer:

- Recurse into the left and right children first.
- If a child exists and its value equals `node.val`, extend that child's chain by one edge; otherwise this side contributes 0.
- The best path whose highest node is `node` uses up to two such chains, so update `ans` with `l + r`.
- Return `max(l, r)`, because a parent can extend a chain through only one child.

```text
ans = 0
dfs(node):
    if node is null: return 0
    l = dfs(node.left)
    r = dfs(node.right)
    l = (node.left exists and node.left.val == node.val) ? l + 1 : 0
    r = (node.right exists and node.right.val == node.val) ? r + 1 : 0
    ans = max(ans, l + r)
    return max(l, r)

dfs(root)
return ans
```

Every simple path in a tree has a unique highest node. At that node the path uses at most one downward chain from each child subtree, and every node on it shares one value, so its length is at most the `l + r` computed there. Conversely, any `l + r` is realized by concatenating the two chains through the node, so the maximum over all nodes is exactly the answer. The induction is on subtree height: `dfs` is the longest single downward chain, since it can continue into at most one child, and the global maximum is updated at every node, including those below.

## Complexity

- **Time:** `O(n)` - each node is visited once with constant work.
- **Space:** `O(h)` for the recursion stack, where `h` is the height; the problem bounds it by 1000, and a skewed tree can be `O(n)`.

## Edge cases

- Empty tree: returns 0.
- Single node: 0, since a path with one node has no edges.
- All values equal: the answer is the tree's diameter in edges, not its height.
- A path that bends at a node: handled by `l + r`.
- Negative values: only equality matters.
- A mismatching child resets that side to 0, but the child's own best path was already recorded during its call.
