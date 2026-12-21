Given scores `nums` and an integer `k`, pick any `k` scores and minimize the difference between the largest and smallest picked. `k` can equal `n` (up to 1000), so considering all `C(n, k)` subsets is hopeless.

The naive trap is to enumerate combinations, or to greedily pick the `k` values closest to the average - the best `k` scores are not necessarily those nearest any single value.

## The key observation

Sort the scores. For any chosen set of `k`, let `lo` and `hi` be its minimum and maximum. In sorted order, the `k` consecutive scores starting where `lo` sits are all at most `hi` (at least `k` scores lie between `lo` and `hi`, the chosen ones), so their span is no larger than `hi - lo`. Hence an optimal set can always be taken as a contiguous window of `k` sorted scores.

## Approach

Sort, then slide a window of length `k` and take the minimum of `nums[i + k - 1] - nums[i]` over all `n - k + 1` windows.

```text
sort(nums)
ans = infinity
for i in 0 .. n-k:
    ans = min(ans, nums[i+k-1] - nums[i])
return ans
```

By the observation, the optimum over all `k`-subsets equals the optimum over consecutive windows: every subset is dominated by the window starting at its minimum, and every window is itself a valid choice, so the window minimum cannot be below the true optimum. The scan evaluates all of them.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` for the scan.
- **Space:** `O(1)` extra (sorting in place).

## Edge cases

- `k = 1`: every window has span 0, answer 0.
- `k = n`: one window, answer `max - min`.
- Duplicate scores: a window of equal values gives 0.
- Already sorted or reverse-sorted input: no special handling needed.
