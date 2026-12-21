Removing a single edge from a binary tree splits it into two components, and the score of that split is the product of their sums. The task is to maximize that product over all edges, then return it modulo $10^9+7$. The important constraint is the tree size - up to $5 \cdot 10^4$ nodes with values up to $10^4$ - which makes the total sum as large as $5 \cdot 10^8$ and a product as large as roughly $2.5 \cdot 10^{17}$: comparisons must happen in 64-bit arithmetic, and the modulus must be applied only after the best product is found. The naive traps are recomputing the sum on both sides of every edge (quadratic) and taking the modulo during the search, which can make a smaller product look larger and select the wrong edge.

## Approach

Every edge is identified by the child node below it, so it is enough to know each node's subtree sum. Do one post-order pass to compute the total sum `s`, then a second post-order pass that returns the subtree sum `t` for each node. Cutting the edge above a non-root node produces sums `t` and `s - t`, so the candidate score is `t * (s - t)`; keep the maximum over all non-root nodes. The root itself is skipped because there is no edge above it, and its candidate would be a zero product.

```text
sum(node):
    if node is null: return 0
    return node.val + sum(node.left) + sum(node.right)

s = sum(root)
best = 0

explore(node):
    if node is null: return 0
    t = node.val + explore(node.left) + explore(node.right)
    if t < s:                      # node is not the root: the edge above it exists
        best = max(best, t * (s - t))
    return t

explore(root)
return best % (10^9 + 7)
```

Each non-root node corresponds to exactly one edge - the edge to its parent - and the two components created by cutting that edge have sums `t` and `s - t`, so `explore` evaluates every possible split exactly once. The maximum is therefore the true maximum product, and since all node values are positive every product is positive, so starting from `best = 0` is harmless. Taking the modulus at the end respects the requirement to maximize before reducing.

## Complexity

- **Time:** $O(n)$ - two traversals, constant work per node.
- **Space:** $O(h)$ recursion depth, which is $O(n)$ in the worst case for a skewed tree.

## Edge cases

- Two nodes: the only edge is evaluated by both passes.
- A chain: every edge splits a prefix from the rest, and the maximum is near the balanced point.
- A star: every child is a one-node subtree.
- Large sums: `t * (s - t)` can exceed 32-bit range, so use 64-bit integers.
- Modulo: applied once at the end, never during comparisons.
