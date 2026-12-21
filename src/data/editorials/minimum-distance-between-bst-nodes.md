Given the root of a binary search tree, we want the smallest difference between the values of any two distinct nodes. The naive trap is comparing every pair, which is $O(n^2)$ and ignores everything the BST structure tells us. A second common attempt is to collect all values into an array and sort it, which is $O(n \log n)$ - correct, but the tree can already hand us the sorted order for free.

## Approach

Traverse the tree in order (left, node, right) with a recursive DFS that carries two pieces of state: the previous visited value `pre` and the best difference `ans` found so far. At each node, update `ans` with `node.val - pre`, then set `pre` to `node.val`. Initialize `pre` to negative infinity and `ans` to positive infinity so the first node contributes nothing.

```text
ans = infinity
pre = -infinity

dfs(node):
    if node is null: return
    dfs(node.left)
    ans = min(ans, node.val - pre)
    pre = node.val
    dfs(node.right)

dfs(root)
return ans
```

An in-order traversal of a BST visits values in nondecreasing order, so `pre` is always the largest already-visited value smaller than the current one. For any two values $a < b$ with other values between them, the consecutive gaps along the sorted order are each smaller than $b - a$ and sum to it, so some consecutive pair is closer than the pair $(a, b)$. Therefore the minimum over all pairs equals the minimum over consecutive values in sorted order - exactly what the traversal checks. Every comparison is a real pair and every pair is dominated by some consecutive comparison, so the answer is exact.

## Complexity

- **Time:** $O(n)$ - each node is visited once and does constant work.
- **Space:** $O(h)$ for the recursion stack, where $h$ is the tree height: $O(\log n)$ when balanced, $O(n)$ in the worst case of a chain.

The constraints allow at most 100 nodes, so even the worst-case stack is small.

## Edge cases

- Exactly two nodes: the answer is their difference.
- A completely skewed tree: recursion depth equals the node count, still fine for $n \le 100$.
- Values up to $10^5$: the sentinel must be far enough below every value that the first comparison is ignored.
- Duplicate values (if they ever appeared) would give a difference of 0, which the comparison handles naturally.
