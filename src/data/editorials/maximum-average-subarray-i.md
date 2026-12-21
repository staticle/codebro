A contiguous subarray of exactly `k` elements has average `sum / k`, so maximizing the average is the same as maximizing the sum - `k` is fixed and positive. The trap is recomputing each window's sum from scratch: there are `n - k + 1` windows of `k` elements, giving `O(nk)` work, up to `10^10` operations at the limits. Sliding the window by one element updates the sum with one addition and one subtraction, so every window is examined in `O(n)`.

## Approach

Compute the sum of the first window `nums[0..k-1]` and remember it as the best sum. Then move the window one position right at a time: add the entering element `nums[i]` and subtract the leaving element `nums[i-k]`. Keep the maximum sum seen. Because `k` never changes, the best average comes from the best sum, so divide once at the end.

```text
s = sum(nums[0..k-1])
best = s
for i = k .. n-1:
    s = s + nums[i] - nums[i-k]
    best = max(best, s)
return best / k
```

The invariant is that at the top of each iteration `s` is the sum of `nums[i-k..i-1]`, the window ending just before index `i`. The update replaces the leaving element with the entering one, restoring the invariant for the next window. The first window is seeded directly and every later window is generated exactly once, so `best` is the maximum over all windows, and dividing by `k` yields the maximum average.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(1)` - only the running sum and the best sum.

## Edge cases

- `k = n`: the loop never runs; the only window is the whole array.
- `k = 1`: each window is a single element, so the answer is the maximum element.
- All values negative: `best` is seeded with the first window's sum rather than `0`, so no zero sneaks into the maximum.
- Single element `[x]` with `k = 1`: returns `x`.
- Integer sums: with `n <= 10^5` and `|nums[i]| <= 10^4`, a window sum stays within `10^9`, inside signed 32-bit range; use a wider accumulator if the constraints grow.
- The return value is a float: perform floating-point division, not integer division.
