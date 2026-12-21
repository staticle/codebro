Given a binary tree, a node `X` is **good** if no node on the path from the root to `X` has a value greater than `X` - equivalently, if `X` is at least the maximum of its root path. Return how many good nodes there are; the root is always good. With up to $10^5$ nodes, the trap is re-walking the path for every node, which is $O(nh)$ and $O(n^2)$ on a skewed tree. Comparing only against the parent is also wrong: on the path `5 -> 2 -> 3`, node 3 beats its parent 2 yet is not good, because 5 above it is larger.

## Approach

A single DFS carries the maximum value seen so far on the path:

- `dfs(node, mx)` where `mx` is the maximum strictly above `node`; call it initially with `-infinity` (or a sentinel below the minimum possible value, `-10^4`) so the root always qualifies.
- If `node` is null, return.
- If `node.val >= mx`, the node is good: increment the counter and set `mx = node.val` for the children.
- Otherwise keep `mx` unchanged.
- Recurse into the left and right children with the (possibly updated) `mx`.
- Return the counter.

```text
ans = 0

dfs(node, mx):
    if node is null: return
    if node.val >= mx:
        ans += 1
        mx = node.val
    dfs(node.left, mx)
    dfs(node.right, mx)

dfs(root, -infinity)
return ans
```

The invariant is that `dfs(node, mx)` is called with `mx` equal to the maximum value on the path from the root to `node`'s parent. A node is good exactly when its value is at least that maximum, i.e. `node.val >= mx`; if so it becomes the new maximum for its descendants, otherwise the maximum is unchanged. Induction over the tree shows each node is visited once with the correct `mx`, so every good node is counted exactly once and no bad node is counted.

## Complexity

- **Time:** $O(n)$ - each node is visited once with constant work.
- **Space:** $O(h)$ recursion stack, $h$ the tree height, up to $O(n)$ in the worst case (a skewed tree).

## Edge cases

- A single node: the root is always good, returns 1.
- Negative values: the initial sentinel must be below `-10^4`; starting at 0 would wrongly reject a negative root.
- Equal values along a path: the comparison is `>=`, so a node equal to the maximum is good.
- Duplicate values in different branches are independent - each path is considered separately.
- A skewed tree of $10^5$ nodes can overflow the call stack in some languages; an explicit stack avoids that.
