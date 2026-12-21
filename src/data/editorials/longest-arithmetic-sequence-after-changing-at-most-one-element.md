You are given `nums` (`4 <= n <= 10^5`, `1 <= nums[i] <= 10^5`). You may replace at most one element with any integer, then choose an arithmetic subarray; return the maximum length. The trap is an `O(n^2)` scan over all subarrays: with `n = 10^5` that is `10^10` pairs.

## The key observation

Let `d[i] = nums[i] - nums[i - 1]`. An arithmetic subarray is exactly a run of equal `d` values. Precompute `f[i]`, the longest run ending at `i`, and `g[i]`, the longest run starting at `i`. Replacing one element can only help in three ways: it extends a run on its left, extends a run on its right, or sits strictly inside with a value fitted between its neighbours.

## Approach

1. Compute `d`.
2. `f[0] = 1`; for `i >= 2`, `f[i] = f[i - 1] + 1` if `d[i] == d[i - 1]`, else 2.
3. `g[n - 1] = 1`; for `i <= n - 3`, `g[i] = g[i + 1] + 1` if `d[i + 1] == d[i + 2]`, else 2.
4. For every `i`: `ans = max(ans, f[i], g[i], f[i - 1] + 1, g[i + 1] + 1)`.
5. For `0 < i < n - 1`: if `nums[i + 1] - nums[i - 1]` is even, let `diff` be half of it; start `k = 3`, add `f[i - 1] - 1` when `d[i - 1] == diff`, add `g[i + 1] - 1` when `d[i + 2] == diff`, and update `ans`.

```text
longestArithmetic(nums):
    d[i] = nums[i] - nums[i - 1]
    f[0] = 1; f[i] = (d[i] == d[i-1]) ? f[i-1] + 1 : 2
    g[n-1] = 1; g[i] = (d[i+1] == d[i+2]) ? g[i+1] + 1 : 2
    ans = 3
    for i = 0 .. n-1:
        ans = max(ans, f[i], g[i])
        if i > 0: ans = max(ans, f[i-1] + 1)
        if i + 1 < n: ans = max(ans, g[i+1] + 1)
        if 0 < i < n-1:
            gap = nums[i+1] - nums[i-1]
            if gap is even:
                diff = gap / 2; k = 3
                if i > 1 and diff == d[i-1]: k += f[i-1] - 1
                if i < n-2 and diff == d[i+2]: k += g[i+1] - 1
                ans = max(ans, k)
    return ans
```

Every arithmetic subarray is a run of equal differences, so without a replacement its length is some `f[j]` or `g[j]`. With a replacement at index `i`, the subarray either ends at `i` (the left run `f[i-1]` plus the new element), starts at `i` (symmetric), or contains `i` strictly between `i - 1` and `i + 1`; the latter forces the common difference to `(nums[i+1] - nums[i-1]) / 2`, which must be an integer, and the run extends left or right only where the existing differences already equal it. The baseline 3 is valid because `n >= 4` and any three elements can be made arithmetic by replacing the middle one.

## Complexity

- **Time:** `O(n)` - constant passes over the array.
- **Space:** `O(n)` for `d`, `f`, `g`.

## Edge cases

- Already arithmetic: `f` captures the full run.
- Replacement values are unconstrained integers, so no range check is needed.
- Odd gap between neighbours: the middle fit is impossible.
- `n == 4`: the smallest input; the baseline still applies.