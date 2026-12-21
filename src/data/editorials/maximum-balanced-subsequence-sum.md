Given `nums`, a subsequence is balanced when each chosen element is at least as large as the previous one plus the index distance: `nums[i_j] - nums[i_{j-1}] >= i_j - i_{j-1}`. Single elements are balanced. Return the maximum sum of a balanced subsequence.

With $n \le 10^5$ and values up to $10^9$, the naive $O(n^2)$ DP over all pairs is too slow. The condition looks like it depends on both value and index, but those can be merged.

## The key observation

Rearrange the condition: `nums[i_j] - i_j >= nums[i_{j-1}] - i_{j-1}`. Define `a[i] = nums[i] - i`. Then a subsequence is balanced exactly when `a` is non-decreasing along it. The problem becomes: choose a non-decreasing subsequence of `a` maximizing the sum of the corresponding `nums` values.

That is a weighted longest non-decreasing subsequence, solvable with a Fenwick tree over the compressed values of `a` that stores prefix maxima of DP values. The DP is `dp[i] = nums[i] + max(0, best dp[j] for j < i with a[j] <= a[i])`. The `0` lets a subsequence start at `i`, and the query is inclusive (`a[j] <= a[i]`) because equal values are allowed.

## Approach

Compress the distinct values of `a`, sweep left to right, query the prefix maximum up to the rank of `a[i]`, add `nums[i]` (at least 0 is taken as the predecessor), and update the tree at that rank. The tree starts at negative infinity so an empty query contributes 0 and single negative elements are still recorded.

```text
maxBalancedSubsequenceSum(nums):
    a = [nums[i] - i for i in 0..n-1]
    vals = sorted(unique(a))
    tree = maxFenwick(length(vals)) initialized to -infinity
    for i in 0..n-1:
        r = rank of a[i] in vals + 1
        best = max(tree.query(r), 0)
        tree.update(r, best + nums[i])
    return tree.query(length(vals))
```

The invariant is that after processing `i`, a prefix query at rank `r` returns the maximum DP value among processed indices whose `a` value has rank at most `r`. By induction, `dp[i]` is the best sum of a balanced subsequence ending at `i`: its predecessor is either nothing or an optimal balanced subsequence ending at some valid `j`, and the query returns exactly the best of those. The final query over all ranks returns the best subsequence anywhere, which is the answer.

## Complexity

- **Time:** $O(n \log n)$ - sorting for compression plus one query and update per element.
- **Space:** $O(n)$ for the compressed values and the tree.

## Edge cases

- `n = 1`: returns the only element.
- All values negative: the answer is the least negative element, e.g. `[-2, -1]` returns `-1`.
- Equal `a` values: allowed, since the original condition is `>=` and the query is inclusive.
- `nums = [3,3,5,6]`: `a = [3,2,3,3]` and the answer 14 comes from indices 1, 2, 3.
- Large sums: up to $10^5 \cdot 10^9$, so 64-bit integers are needed.
