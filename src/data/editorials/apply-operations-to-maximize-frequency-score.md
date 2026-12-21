Spend at most `k` unit changes (increase or decrease) on `nums` to maximize the count of the most frequent value. With `n` up to `10^5` and `k` up to `10^14`, the naive trap is trying every target value and every count, or a DP over value ranges that ignores how operations are shared. Two ideas make it tractable: for a fixed count `m`, only contiguous windows of the sorted array matter, and feasibility is monotone in `m`, so binary search applies.

## Approach

Sort `nums` and build prefix sums. Making `m` chosen elements equal to some `x` costs $\sum |v - x|$, which the median minimizes; if the chosen elements are not contiguous in sorted order, swapping in a closer unchosen element never increases the cost, so it is enough to check every window `[i, j)` with `j - i = m`. With `mid = (i+j)/2` and `x = nums[mid]`, the cost is

- left: `(mid - i) * x - (s[mid] - s[i])`
- right: `(s[j] - s[mid]) - (j - mid) * x`

and the window works when their sum is at most `k`. If any window works, `m` is achievable; if `m` is achievable so is `m-1` (drop one element), so binary search the largest feasible `m` in `0..n`.

```text
sort nums
s[0] = 0; s[t] = s[t-1] + nums[t-1] for t in 1..n

can(m):
    for i in 0 .. n-m:
        j = i + m; mid = (i + j) / 2; x = nums[mid]
        left  = (mid - i) * x - (s[mid] - s[i])
        right = (s[j] - s[mid]) - (j - mid) * x
        if left + right <= k: return true
    return false

lo = 0; hi = n
while lo < hi:
    m = (lo + hi + 1) / 2
    if can(m): lo = m
    else: hi = m - 1
return lo
```

For a window, the prefix sums give the distance to the median in `O(1)`: elements left of `mid` are raised to `x`, elements from `mid` onward lowered (the median contributes 0 to both sides). The median is optimal because moving `x` toward it decreases the left gap and the right gap simultaneously. `can` is exact for a fixed `m`, and the binary search relies on monotonicity to find the maximum. Since `k` is "at most", under-spending is fine.

## Complexity

- **Time:** `O(n log n)` - sorting plus `O(log n)` checks of `O(n)` windows.
- **Space:** `O(n)` for the prefix sums.

## Edge cases

- `k = 0`: only windows of already-equal elements cost 0, so the answer is the largest existing frequency.
- `k` huge: all elements can be equalized, answer `n`.
- `n = 1`: answer 1 (a window of size 1 costs 0).
- Duplicates and widely spread values are handled by the same window scan.
- Costs reach `10^14`, so prefix sums and `k` need 64-bit arithmetic in C++/Java.
