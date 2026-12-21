Given the root of a binary search tree and bounds `low <= high`, sum every node value inside the inclusive range. The tree can have $2 \cdot 10^4$ nodes. A plain traversal of all nodes is the naive approach: correct, but it ignores the one property the tree was built around, and a careless version also recurses into subtrees that cannot possibly contain a value in range.

## Approach

DFS with pruning based on the BST invariant (left subtree values are smaller than the node, right subtree values larger):

- Add `x = node.val` if `low <= x <= high`.
- Recurse left only if `x > low`.
- Recurse right only if `x < high`.

```text
dfs(node):
    if node is null: return 0
    x = node.val
    ans = x if low <= x <= high else 0
    if x > low:  ans += dfs(node.left)
    if x < high: ans += dfs(node.right)
    return ans

return dfs(root)
```

The strict comparisons are deliberate. If `x == low`, every value in the left subtree is strictly less than `low`, so nothing there can qualify. If `x == high`, the right subtree is entirely above `high`. When `x` lies strictly inside the bounds, both subtrees may still contain range values and both are explored.

## Correctness

Every node with `low <= x <= high` is visited and added: along the path from the root, a subtree is skipped only when all its values are outside the range, which cannot happen on the path to an in-range node. Every node added is in range by the explicit test. Nodes outside the range are never added. The recursion returns the sum of qualifying values in each explored subtree, so the root call returns the total. Null children contribute zero, so a leaf is handled by the base case.

## Complexity

- **Time:** `O(n)` in the worst case, when every node lies in range; in practice only nodes whose subtree can intersect the range are visited, so a narrow range costs `O(h + k)` for height `h` and `k` in-range nodes.
- **Space:** `O(h)` recursion stack, up to `O(n)` for a completely skewed tree.

## Edge cases

- Single node: returns its value if in range, else `0`.
- `low == high`: only nodes equal to that value are summed.
- Range covering all values: the answer is the sum of the whole tree.
- Range excluding everything: both pruning conditions cut most branches and the answer is `0`.
- Skewed tree: recursion depth can reach `n`; an iterative stack avoids overflow in languages with small stacks.
- The reference also handles a null root, although the constraints guarantee at least one node.
