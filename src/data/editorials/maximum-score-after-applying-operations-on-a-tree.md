A tree rooted at 0 carries a positive value at each node. One operation picks a node, adds its current value to the score and zeroes it. The tree must stay healthy: the sum of current values on every root-to-leaf path is non-zero. Maximize the final score.

With $n$ up to $2 \cdot 10^4$, enumerating which nodes to zero is hopeless. The naive trap is greedy: zeroing the largest value looks good but can zero a whole root-to-leaf path and break health. The real structure is that health is a per-path constraint.

## The key observation

Values are positive and only ever decrease to zero, so a path sum is zero exactly when every node on it has been zeroed. Health means each root-to-leaf path keeps at least one un-zeroed node. Since the score is the sum of zeroed values, maximizing it is the same as minimizing the sum of kept values subject to hitting every root-to-leaf path.

## Approach

Equivalently, run a two-state DP. For node `i`, let `all` be the best score in its subtree assuming the path above `i` already has a non-zero sum (then everything may be zeroed), and `safe` the best score assuming the path above sums to zero (then some node below must be kept). With a non-zero path above, zeroing everything gives `all = values[i] + sum(all_child)`. With a zero path above, either keep `i` and zero freely below (`sum(all_child)`), or zero `i` and require each child subtree to be safe (`values[i] + sum(safe_child)`).

```text
dfs(i, parent):
    total = values[i]
    sum_all = 0
    sum_safe = 0
    is_leaf = true
    for c in neighbors(i) where c != parent:
        is_leaf = false
        (ca, cb) = dfs(c, i)
        sum_all += ca
        sum_safe += cb
    if is_leaf:
        return (values[i], 0)
    return (values[i] + sum_all, max(values[i] + sum_safe, sum_all))

answer = dfs(0, -1).safe
```

A leaf with a zero path above must not be zeroed, hence `safe = 0` and `all = values[i]`. The induction is on subtree height: given the state of the path above, the two choices at `i` are exhaustive, and each child subtree is independent, so the recurrence returns an optimal value for each state. The root has an empty path above, which sums to zero, so the answer is its `safe` value.

## Complexity

- **Time:** $O(n)$ - each node is visited once.
- **Space:** $O(n)$ for the recursion stack (or an explicit order).

## Edge cases

- `n = 2`: the answer is `max(values[0], values[1])`, since one of the two must be kept.
- A star: either keep the root or keep every leaf, so the minimum kept sum is `min(values[0], sum of leaf values)`.
- A chain: each root-to-leaf path is the whole chain, so at least one node stays.
- Large values: sums reach $2 \cdot 10^{13}$, so 64-bit integers are required.
- Deep trees: recursion depth can be $2 \cdot 10^4$, which may need an iterative traversal.
