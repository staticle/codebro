Given a binary tree with up to $10^4$ nodes, return the node count of the largest subtree that is also a BST, where a subtree must include all descendants of its root. The naive trap is to test each node top-down by traversing its subtree - $O(n^2)$ - or to check only `left.val < root.val < right.val`. The local check misses deeper violations, such as a value in the right subtree that is smaller than the root.

## Approach

Do one post-order traversal that returns a triple for each subtree: `(min, max, size)` when the subtree is a BST, and a sentinel `(MIN, MAX, 0)` when it is not. A null child returns `(INF, -INF, 0)`, which behaves as an empty BST.

At a node, recurse into both children first. The subtree is a BST exactly when `left.max < node.val < right.min`. Because each child is either a BST, whose min and max are its true bounds, or invalid, whose sentinel bounds always fail the comparison, this single check validates the entire subtree, not just the immediate children. If it passes, the size is `left.size + right.size + 1`, the global answer is updated, and the node returns `(min(node.val, left.min), max(node.val, right.max), size)`. Otherwise it returns the sentinel.

```text
ans = 0
dfs(node):
    if node == null:
        return (INF, -INF, 0)
    l = dfs(node.left)
    r = dfs(node.right)
    if l.max < node.val and node.val < r.min:
        ans = max(ans, l.size + r.size + 1)
        return (min(node.val, l.min), max(node.val, r.max), l.size + r.size + 1)
    return (MIN, MAX, 0)
return ans
```

The proof is by induction on height. The empty subtree is a BST and its sentinels are neutral bounds. For a node, if both children are BSTs and `left.max < node.val < right.min`, then every left value is smaller and every right value larger than the root; combined with the children being BSTs, the in-order sequence is sorted, so the whole subtree is a BST with the returned bounds. If a child is invalid or a bound check fails, the subtree contains a violation and cannot be a BST, and the sentinel propagates that fact upward. Every BST subtree is examined exactly once at its root, so the maximum recorded is the largest.

## Complexity

- **Time:** `O(n)` - each node is visited once and does constant work.
- **Space:** `O(h)` - recursion stack, where `h` is the height (up to `n` for a skewed tree).

## Edge cases

- Empty tree: returns `0`.
- Single node: returns `1`.
- Equal values: strict comparisons reject duplicates, so a chain of equal values yields `1`.
- Negative values: the `INF`/`-INF` sentinels lie outside the value range, so they never collide with real data.
- A very skewed tree: recursion depth reaches `n`; an explicit stack avoids limits in constrained runtimes.
