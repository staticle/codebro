We are given the root of a binary tree and must find the largest absolute difference between the values of two distinct nodes where one is an ancestor of the other. With up to 5000 nodes, the naive approach - for every node, walk all of its ancestors and compare - is $O(n^2)$: on a long chain that is millions of comparisons, and the same ancestor values get re-examined for every descendant. The reference does it in one pass by noticing what actually matters about a path.

## The key observation

For a fixed descendant $b$, we want the ancestor $a$ maximizing $|a.val - b.val|$. Among a set of numbers, the one farthest from $b.val$ is always either the smallest or the largest. So instead of remembering every ancestor, it is enough to carry the minimum and maximum value seen on the path from the root down to the current node.

## Approach

Run a depth-first search that passes `lo` and `hi`, the minimum and maximum values on the path so far:

1. At the current node, update the answer with $\max(|lo - val|, |hi - val|)$.
2. Fold the node's own value into `lo` and `hi`.
3. Recurse into the left and right children with the updated bounds.
4. Seed the search with `lo = hi = root.val`, and return the accumulated answer.

```text
ans = 0
dfs(node, lo, hi):
    if node is null: return
    ans = max(ans, |lo - node.val|, |hi - node.val|)
    lo = min(lo, node.val)
    hi = max(hi, node.val)
    dfs(node.left, lo, hi)
    dfs(node.right, lo, hi)

dfs(root, root.val, root.val)
return ans
```

The invariant is that when `dfs(node, lo, hi)` is called, `lo` and `hi` are exactly the minimum and maximum values on the root-to-node path, including the node itself. Initially the path is just the root. Extending the path by one child only adds that child's value, so taking `min` and `max` restores the invariant.

This invariant proves correctness in both directions. For any ancestor-descendant pair $(a, b)$, when the search reaches $b$, $a$'s value lies between `lo` and `hi`; the function $|x - b.val|$ is maximized at an endpoint of an interval containing $x$, so the candidate recorded at $b$ is at least $|a.val - b.val|$. Conversely, `lo` and `hi` are attained by real nodes on the path, so every candidate recorded corresponds to a genuine ancestor-descendant pair (and when all path values are equal the candidate is $0$, which is correct). Taking the maximum over all nodes therefore gives exactly the desired answer.

## Complexity

- **Time:** $O(n)$ - each node is visited once and does constant work.
- **Space:** $O(h)$ for the recursion stack, where $h$ is the tree height; $O(n)$ in the worst case of a skewed chain.

## Edge cases

- Two nodes only: the answer is simply $|root.val - child.val|$.
- All values equal: every difference is $0$ and the answer is $0$.
- A left-only or right-only chain: still correct, though recursion depth reaches $n$ (5000 at most).
- Extreme values ($0$ and $10^5$): the difference fits comfortably in a 32-bit integer.
- Duplicate values on a path: `lo` and `hi` stay correct and the answer is unaffected.
