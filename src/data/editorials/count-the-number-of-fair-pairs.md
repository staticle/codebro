Count index pairs `i < j` with `lower <= nums[i] + nums[j] <= upper`. With `n` up to `10^5`, checking all pairs is `O(n^2)` - about `5 * 10^9` operations - so the pair condition has to become range counting.

## The key observation

After sorting, for a fixed `i` the sum `nums[i] + nums[j]` is non-decreasing in `j`, so the valid `j > i` form a contiguous interval. Its ends are found by binary search: the first `j` with `nums[j] >= lower - nums[i]` and the first `j` with `nums[j] >= upper - nums[i] + 1`. Sorting is safe because fairness depends only on the two values, not on their original positions, and restricting to `j > i` counts each unordered pair exactly once.

## Approach

- Sort `nums`.
- For each `i`, binary search from `i + 1` for `lo = lower_bound(lower - nums[i])`.
- Also from `i + 1`, find `hi = lower_bound(upper - nums[i] + 1)`.
- Add `hi - lo` to the answer.

```text
nums.sort()
ans = 0
for i in 0..n-1:
    lo = lower_bound(nums, lower - nums[i], from = i + 1)
    hi = lower_bound(nums, upper - nums[i] + 1, from = i + 1)
    ans += hi - lo
return ans
```

Because the array is sorted, `lower_bound(x, from)` is the first index at least `from` whose value is `>= x`. For fixed `i`, `nums[j] >= lower - nums[i]` is exactly `nums[i] + nums[j] >= lower`, and `nums[j] < upper - nums[i] + 1` is exactly `nums[i] + nums[j] <= upper`. Hence every `j` in `[lo, hi)` is fair with `i`, and no other is. Every fair unordered pair `{p, q}` appears once: at the earlier of the two sorted positions, with the later one found in its interval, so the total is exact.

## Complexity

- **Time:** `O(n log n)` - sorting plus `n` binary searches of `O(log n)`.
- **Space:** `O(1)` or `O(log n)` depending on the sort; the searches are iterative.

## Edge cases

- `n = 1`: no pairs, answer `0`.
- Negative values: the targets `lower - nums[i]` can fall outside the array; binary search clamps naturally.
- Duplicate values: positions still count separately, and each pair of equal values is counted once.
- All pairs fair: the result is `n(n-1)/2`, about `5 * 10^9` - use 64-bit.
- `lower == upper`: the interval is a single sum value, and `hi - lo` still counts exact matches.
- Bounds near `10^9`: sums reach `2 * 10^9`, so widen before adding.
