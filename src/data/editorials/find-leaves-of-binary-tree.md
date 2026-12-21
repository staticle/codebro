Given the root of a binary tree, repeatedly collect all leaf nodes and remove them, and return the collected values round by round until the tree is empty. There are at most 100 nodes. The naive approach is to literally repeat "collect leaves, delete leaves": each round needs a traversal, giving $O(n^2)$ on a skewed tree, plus fragile parent/child bookkeeping while deleting nodes you are still walking. What matters is that a node's round is determined by its distance from its descendants, not by its depth from the root.

## Approach

A single post-order DFS computes, for every node, the round in which it is removed, and appends its value to that round's bucket:

- `dfs(null) = 0`.
- `dfs(node)`: `h = max(dfs(node.left), dfs(node.right))`; ensure a bucket exists at index `h`; append `node.val` to `ans[h]`; return `h + 1`.

A leaf has two null children, so `h = 0` and it lands in the first bucket. A node whose deepest child is removed in round `h - 1` lands in round `h`. Since children are visited before their parent, buckets are created in increasing order and each node is appended to the right one.

```text
ans = []
dfs(node):
    if node is null: return 0
    h = max(dfs(node.left), dfs(node.right))
    if len(ans) == h: ans.push([])
    ans[h].push(node.val)
    return h + 1
dfs(root)
return ans
```

**Why the bucket index is the removal round.** Claim: `dfs` returns `r + 1`, where `r` is the round in which the node is removed, and appends the node to `ans[r]`. By induction: a leaf is removed in round 0 and returns 1. A non-leaf is removed one round after both children are gone, i.e. in round $1 + \max(r_L, r_R)$; by induction `h = max(dfs(left), dfs(right)) = max(r_L + 1, r_R + 1) = 1 + max(r_L, r_R)`, which is exactly its round. It appends to `ans[h]` and returns `h + 1`, closing the induction. Every node therefore appears once, in its round's bucket. Order inside a bucket is post-order and arbitrary, which the statement explicitly allows. The `len(ans) == h` guard only creates a bucket the first time a round appears; a later node of a lower round simply appends to the existing one.

## Complexity

- **Time:** `O(n)` - each node is visited exactly once with constant work per visit.
- **Space:** `O(n)` for the output plus `O(h)` recursion stack on a tree of height `h` (`O(n)` in the worst, skewed case).

## Edge cases

- A single node: one bucket, `[[root.val]]`.
- A skewed tree: `n` buckets of one node each, ordered from the leaf upward.
- A balanced tree: buckets group by distance from the leaves, not by depth from the root.
- An empty tree: `dfs(null)` returns 0 and `ans` stays empty (the constraints guarantee at least one node).
- Negative values: only the order within a bucket is affected, and that order is arbitrary.
