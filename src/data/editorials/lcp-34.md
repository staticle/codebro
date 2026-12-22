A binary tree of values is painted blue, and every connected blue component may contain at most `k` nodes; maximize the sum of blue values. The constraint `k <= 10` is the tell: the only thing a subtree needs to tell its parent is the size of the blue component touching its root, because that is the one that can merge upward. The naive traps are a value-greedy paint (a valuable node can merge two components past `k`) and a per-node independent choice (it ignores the size budget across the parent edge).

## Approach

```text
dfs(u):
    if u is null: return array of k+1 zeros
    L = dfs(u.left); R = dfs(u.right)
    dp = array of k+1 zeros
    dp[0] = max(L) + max(R)
    for i in 0..k-1:
        for j in 0..k-i-1:
            dp[i+j+1] = max(dp[i+j+1], u.val + L[i] + R[j])
    return dp
return max(dfs(root))
```

`dp[s]` is the best total blue value in `u`'s subtree when the blue component containing `u` has exactly `s` nodes; `s = 0` means `u` is white. If `u` is white, the components in the two children are unrelated to each other and can each be chosen independently, so `dp[0]` is the sum of the children's best entries. If `u` is blue, its component is `1 + i + j`, where `i` and `j` are the sizes coming from the left and right child (0 when that child is white), and the loop only admits `i + j + 1 <= k`.

The invariant is that `dp[s]` is exactly the maximum over valid colorings of the subtree whose root component has size `s`, with every other component already at most `k`. The base case (empty subtree) has no blue nodes. The recurrence partitions colorings by the color of `u`: white gives the first line, blue gives the second, and the size cap is enforced exactly by the loop bound. By induction every entry is attainable and optimal, and the root has no parent, so `max(dp)` at the root is the answer.

## Complexity

- **Time:** $O(n k^2)$ - each node merges $k \times k$ pairs at worst.
- **Space:** $O(hk)$ live arrays along the recursion, where $h$ is the height.

## Edge cases

- `k = 1`: a blue node must be isolated, so `dp[1]` competes with leaving it white.
- Single node: the answer is its value (any `k >= 1`).
- A long chain of $10^4$ nodes: recursion depth matters in languages with small stacks.
- `k` larger than the subtree size: the component may cover the whole subtree.
- Values are positive, but a node can still be left white because painting it would merge components past `k`.
- Duplicate values: irrelevant, only sizes and sums matter.
