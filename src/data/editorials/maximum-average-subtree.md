Given a binary tree with up to $10^4$ nodes and non-negative values, return the maximum average `sum / size` over every subtree - every node together with all of its descendants. The naive trap is to recompute each subtree's sum by traversing it, which is $O(n^2)$ on a skewed tree, or to compare only leaves, which misses internal subtrees whose average can beat every leaf (a node plus one large child often does).

## The key observation

A subtree's sum and size are exactly its children's sums and sizes plus the node itself: `sum = val + left.sum + right.sum` and `size = 1 + left.size + right.size`. So one post-order pass computes both numbers for every subtree in constant time per node, and can evaluate the average at the same moment.

## Approach

- `dfs(node)` returns `(sum, size)` for the subtree rooted at `node`; for `null` return `(0, 0)`.
- Recurse into the left and right children.
- Combine: `s = node.val + l.sum + r.sum`, `t = 1 + l.size + r.size`.
- Update a global best with `s / t`, using floating-point division.
- Return `(s, t)` upward.
- The answer is the global best after `dfs(root)`.

```text
best = 0
dfs(node):
    if node == null: return (0, 0)
    (ls, ln) = dfs(node.left)
    (rs, rn) = dfs(node.right)
    s = node.val + ls + rs
    t = 1 + ln + rn
    best = max(best, s / t)
    return (s, t)
dfs(root)
return best
```

By induction on the tree structure, `dfs(v)` returns the exact sum and node count of `v`'s subtree: the empty tree contributes nothing, and the recursive step adds the node plus both children, whose subtrees are disjoint from each other. Every subtree of the tree is the subtree of exactly one node, so taking the maximum over the averages recorded at all nodes equals the maximum over all subtrees. Since values are non-negative, initializing `best` to 0 is safe.

## Complexity

- **Time:** `O(n)` - each node is visited exactly once.
- **Space:** `O(h)` recursion stack, which is `O(n)` for a skewed tree; each frame holds a constant-size pair.

## Edge cases

- A single node: its own value is the answer.
- `root = [0, null, 1]` returns 1, from the leaf.
- All values zero: the answer is 0.
- A fully skewed tree: recursion depth equals the node count, so stack usage matters.
- The total sum can reach $10^9$ (10^4 nodes times 10^5), which still fits a signed 32-bit integer, but the average must be computed in floating point to avoid integer division truncation.
