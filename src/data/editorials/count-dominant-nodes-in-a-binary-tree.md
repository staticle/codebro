A node of a binary tree is dominant if its value equals the maximum over its entire subtree; with up to `10^5` nodes, count them. The naive trap is the obvious per-node check - walk the whole subtree below each node to compute its maximum - which costs `O(n^2)` in the worst case (a chain of `10^5` nodes) and is far more than the constraint budget invites. The dominance test is actually local once you know two numbers: the maxima of the left and right subtrees.

## Approach

One bottom-up pass returns each node's exact subtree maximum to its parent, so no subtree is ever re-walked:

1. Run a post-order DFS where `dfs(node)` returns the maximum value in the subtree rooted at `node`, and `dfs(null)` returns a sentinel below every legal value.
2. At each node, compute `mx = max(node.val, dfs(left), dfs(right))`.
3. If `mx == node.val`, the node is dominant; increment the answer.
4. Return `mx` to the caller.

```text
ans = 0

function dfs(node):
    if node == null: return -infinity
    l = dfs(node.left)
    r = dfs(node.right)
    mx = max(node.val, l, r)
    if mx == node.val: ans += 1
    return mx

dfs(root)
return ans
```

The invariant is proved by induction on subtree height: `dfs(node)` returns exactly the maximum of the subtree rooted at `node`, because that maximum is `max(node.val, left subtree max, right subtree max)` and the null children contribute the sentinel, which is strictly below every legal value (values start at `1`) and can never win the comparison. Given the invariant, a node is dominant precisely when `node.val` equals the returned `mx` - the test at step 3 is literally the definition applied to already-correct numbers - and every node is visited exactly once, so each dominant node is counted once and non-dominant nodes never are.

## Complexity

- **Time:** `O(n)` - one visit per node with constant work.
- **Space:** `O(h)` recursion stack, `O(n)` in the worst case for a degenerate tree.

## Edge cases

- Single node: the root is trivially dominant, answer `1`.
- All values equal: every node satisfies `mx == node.val` (comparison is `==`, not `>`), so all `n` nodes count.
- Deep chains: recursion depth is `O(n)`; switch to an iterative post-order if the stack limit is a concern.
- The completeness guarantee in the constraints is not needed by the algorithm - any binary tree works.
- The sentinel must be below all legal values; `Integer.MIN_VALUE` in the Java reference is safe because values are at least `1`.