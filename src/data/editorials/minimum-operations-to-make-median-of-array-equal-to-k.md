With `n` up to `2 * 10^5`, the median is pinned by sorting: it is the element at index `m = n >> 1` (the larger middle for even `n`). From there the answer is a sum of per-element deficits, so no search over final arrays or binary search on the operation count is needed. The naive trap is to only move `nums[m]`: elements left of it that exceed `k` would then sort after it and push the median above `k`, so they must be brought down too.

## Approach

Sort the array and set `m = n >> 1`, `ans = |nums[m] - k|`. If `nums[m] > k`, walk left from `m-1` while values exceed `k`, adding `nums[i] - k` each time. If `nums[m] < k`, walk right while values are below `k`, adding `k - nums[i]`. Values on the opposite side already sit where they belong and cost nothing.

```text
sort(nums)
m = n >> 1
ans = abs(nums[m] - k)
if nums[m] > k:
    for i = m-1 down to 0 while nums[i] > k:
        ans += nums[i] - k
else:
    for i = m+1 up to n-1 while nums[i] < k:
        ans += k - nums[i]
return ans
```

Consider the case `nums[m] > k` and let `c` be the first index with `nums[c] > k` (`c <= m`). In any final array whose median is `k`, at most `n - m - 1` elements may remain above `k` - otherwise the `m`-th smallest (0-indexed) would exceed `k`. Originally `n - c` elements are above `k`, so at least `(n - c) - (n - m - 1) = m + 1 - c` of them must be reduced to `k` or below. The cheapest ones to reduce are the smallest, namely indices `c..m`, at `nums[i] - k` operations each - one operation moves one element by exactly one. Reducing precisely those elements to `k` leaves a sorted array with `k` at index `m`, so the bound is attained. The case `nums[m] < k` is the mirror image: at least the elements `m..d`, where `d` is the last index below `k`, must be raised to `k`.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the walks.
- **Space:** `O(1)` beyond the input array (the sort itself may use `O(log n)` stack).

## Edge cases

- `n = 1`: `m = 0` and the answer is simply `|nums[0] - k|`.
- Already equal to `k`: both walks stop immediately and the answer is `0`.
- Even length: the median is the upper middle, which is why `m = n >> 1`.
- `k` above every element or below every element: the walk covers the needed side entirely.
- Duplicates of `k` stop the walk, since they need no operations.
- The answer can exceed 32 bits (`2 * 10^5` elements times `10^9`), so the C++ and Java references accumulate into 64-bit integers.
