The tree is special: every internal node has exactly two children and its value equals the minimum of theirs, so the root holds the global minimum. We must return the second smallest distinct value, or -1 if there is none. With at most 25 nodes, collecting and sorting would work, but the naive trap is assuming the answer is the smaller child of the root or anything on the second level - the second minimum can be arbitrarily deep (root 2, a child 2, and a grandchild 5).

## Approach

Run a DFS over every node with the root value as a threshold. A node whose value is strictly greater than the root's is a candidate; keep the smallest candidate, initialized to -1. Values equal to the minimum are ignored because they are copies of the global minimum, not a second minimum.

```text
ans = -1
dfs(node):
    if node is null: return
    dfs(node.left)
    dfs(node.right)
    if node.val > root.val:
        ans = node.val if ans == -1 else min(ans, node.val)

dfs(root)
return ans
```

The traversal visits every node exactly once, and a node contributes exactly when its value exceeds the global minimum; `ans` is the minimum over all contributors. That is precisely the smallest distinct value greater than the minimum, and it stays -1 when no such value exists. The special-tree property guarantees the root is the global minimum, so this is exactly the second minimum.

## Complexity

- **Time:** `O(n)` - every node is visited once.
- **Space:** `O(h)` for the recursion stack, `h` up to `n` (at most 25).

## Edge cases

- A single node: returns -1.
- All nodes equal: returns -1.
- Many copies of the minimum, with the second minimum in one deep leaf: still found.
- Values up to $2^{31}-1$: the `-1` sentinel is safe because node values are at least 1.
- Empty children are handled by the null check.
