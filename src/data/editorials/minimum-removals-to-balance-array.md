Given an integer array `nums` and a multiplier `k`, an array is balanced when its maximum is at most `k` times its minimum. Return the fewest elements to remove so the remainder is balanced; the remainder may not be empty, and a single element always counts as balanced. With `n` up to $10^5$ and values up to $10^9$, the trap is trying every pair of surviving candidates as min and max in $O(n^2)$, or sliding a window over the original order, which says nothing about relative magnitude after removals.

## The key observation

After sorting, any balanced set that survives sits inside a contiguous window whose first element is the set's minimum and whose last element is at most $k$ times it. Minimizing removals is therefore exactly maximizing the kept window: find the longest window `[i..j]` with `nums[j] <= k * nums[i]`, and remove the rest.

## Approach

- Sort `nums`.
- For each index `i`, treat `nums[i]` as the window's minimum. Since the array is sorted, every element between `i` and `j` lies in `[nums[i], nums[j]]`, so the window is balanced exactly when `nums[j] <= k * nums[i]`.
- Use `bisect_right(nums, k * nums[i])` to jump to the first index whose value exceeds the budget. The window `[i, j)` is then valid and maximal for this minimum.
- Track the largest window length `cnt` over all `i`.
- Return `len(nums) - cnt`.

```text
sort nums
cnt = 0
for i, x in enumerate(nums):
    j = first index with nums[j] > k * x   # bisect_right(nums, k * x)
    cnt = max(cnt, j - i)
return len(nums) - cnt
```

Every window the scan measures is balanced: its minimum is `nums[i]` and its maximum is at most `k * nums[i]`, so it is a legal remainder. Conversely, take any balanced set with minimum `m` and maximum `M <= k * m`; in sorted order all of its elements lie between the first occurrence range of `m` and the last index whose value is at most `k * m`, which is precisely the window the scan measures for `i` at `m`'s position. So the longest measured window is at least as large as any balanced set, and every measured window is a balanced set - the two bounds meet, and `n - cnt` is the minimum number of removals. Note `k * x` reaches $10^{14}$, so typed languages need 64-bit arithmetic here.

## Complexity

- **Time:** $O(n \log n)$ - one sort plus `n` binary searches.
- **Space:** $O(1)$ extra beyond the sort, since the window scan uses counters only.

## Edge cases

- Already balanced array: the whole array is one valid window, answer `0`.
- `k = 1`: only windows of equal values survive, so the answer is `n` minus the largest multiplicity.
- Duplicates: `bisect_right` keeps every value equal to the budget, so ties are never removed unnecessarily.
- `n = 1`: a single element is balanced, answer `0`.
- Values near $10^9$ with `k` near $10^5$: product overflows 32-bit integers.
- The global maximum and minimum often cannot coexist; removing them is what the window computation charges for.
