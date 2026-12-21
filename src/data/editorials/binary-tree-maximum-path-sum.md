A path is any chain of connected nodes - not necessarily through the root, and not necessarily ending at a leaf - and it must be non-empty. The trap is returning the best path sum found in a subtree to the parent: if that best path bends across two branches, attaching it to the parent would revisit the bend node and produce an invalid path. The value passed upward must be a single downward chain.

## Approach

Post-order DFS. `dfs(node)` returns the maximum sum of a downward path starting at `node` and going into at most one child - the best gain a parent could attach. At each node:

- `left = max(0, dfs(node.left))`, `right = max(0, dfs(node.right))`. Clamping at zero means a loss-making branch is simply not taken.
- The best path bending at this node is `node.val + left + right`; update a global answer with it.
- Return `node.val + max(left, right)` - one branch only, so the chain stays simple for the parent.

The answer starts at `-1001`, below the minimum node value `-1000`, so even a single negative node sets it.

```text
ans = -infinity
dfs(node):
    if node is null: return 0
    left = max(0, dfs(node.left))
    right = max(0, dfs(node.right))
    ans = max(ans, node.val + left + right)
    return node.val + max(left, right)
dfs(root)
return ans
```

Every path has a unique highest node `h`, and at `h` it uses zero, one, or two downward branches. Each branch, if present, is a best downward path in that child's subtree, which the recursion returns - a negative branch is dropped by the clamp, matching the choice to use none. The candidate computed at every node covers exactly that shape, so every path is considered at its highest node. The return value is a valid downward path by construction, so the parent can extend it without overlapping nodes. Induction on subtree height proves both claims.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` recursion stack, where `h` can be `n` for a skewed tree.

## Edge cases

- Single node with value `-3`: no children, candidate `-3`, answer `-3`.
- All-negative tree: the clamps force every child contribution to `0`, so the answer is the maximum single node value, which is the best non-empty path.
- Best path entirely inside one subtree: the global answer captures it even though the value returned to the root follows one branch.
- `[1,2,3]`: at the root, `2 + 1 + 3 = 6`.
- Zero-valued nodes: a zero branch is kept by the clamp, which is harmless since it adds nothing.
