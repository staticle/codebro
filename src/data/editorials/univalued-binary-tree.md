A binary tree is uni-valued when every node carries the same value. Given the root, return `true` or `false`. The tree has at most 100 nodes, so any traversal is fast enough; the only naive trap is checking just the root against its immediate children, which misses a mismatch deeper down, or mishandling `null` children.

## Approach

Remember the root's value once, then run a depth-first traversal:

- A `null` node is vacuously fine - return `true`.
- For a real node, it must equal the remembered value, and both its subtrees must also be uni-valued.
- Combine with short-circuit `and`, so the first mismatch stops the recursion.

The Java reference stores the value in a field and has `dfs` return `root.val == x && dfs(root.left) && dfs(root.right)`; the C, Go, Rust, Swift and Kotlin solutions are the same idea in their own idioms.

```text
value = root.val

dfs(node):
    if node is null:
        return true
    return node.val == value
       and dfs(node.left)
       and dfs(node.right)

return dfs(root)
```

`dfs(node)` returns exactly the statement "every node in the subtree rooted at `node` has value `value`". For `null` that is vacuously true. For a real node, the subtree is the node plus its two subtrees, so the conjunction of the node's own check and the two recursive results is precisely the claim; short-circuit evaluation only skips work after a failure. Calling it on the root therefore decides the whole tree, and since the root itself is compared to its own value, a single-node tree is correctly `true`.

## Complexity

- **Time:** `O(n)` - each node is visited once and does constant work.
- **Space:** `O(h)` for the recursion stack, where `h` is the height: `O(log n)` when balanced, `O(n)` for a chain - at most 100 frames here.

## Edge cases

- Single node: always `true`.
- Value `0`: storing the root value works for any integer, so no falsy sentinel problem.
- A mismatch far below the root: the recursion reaches it, unlike a children-only check.
- One child missing: `null` children return `true`, so the existing subtree is still checked.
- Mixed shapes such as `[2,2,2,5,2]`: the left subtree fails, and short-circuiting stops early.
- A chain of 100 nodes: linear stack depth, still well within limits.
