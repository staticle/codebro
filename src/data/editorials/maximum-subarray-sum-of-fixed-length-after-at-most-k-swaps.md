We may swap any two distinct positions at most `k` times, then score the best subarray of exactly `length` positions. With `n <= 300` we can afford re-examining every window, but the naive trap is simulating swaps greedily or deciding them online: a swap between two positions both inside the window (or both outside) never changes the window sum, and a single swap can only exchange one window element for one outside element.

## The key observation

Fix the window's positions. Only cross-boundary swaps matter, and each replaces exactly one element of the window, so at most `min(k, length, n - length)` elements can be improved. For exactly `t` cross swaps the best window sum is the original sum plus the `t` largest gains `outside[j] - inside[j]`, pairing the largest outside values with the smallest inside values. If a gain is not positive, using fewer swaps is at least as good.

## Approach

- Set `maxSwaps = min(k, length, n - length)`.
- For every window start `i`:
  - Sort the window ascending and the remaining elements descending.
  - Start from the window sum; for `j` in `0..maxSwaps-1` add `outside[j] - inside[j]` when it is positive, otherwise stop.
  - Keep the best total.

```text
maxSwaps = min(k, length, n - length)
ans = -inf
for i in 0..n-length:
    inside  = sort(nums[i .. i+length-1]) ascending
    outside = sort(nums[0..i-1] + nums[i+length..n-1]) descending
    total = sum(inside)
    for j in 0..maxSwaps-1:
        gain = outside[j] - inside[j]
        if gain <= 0: break
        total += gain
    ans = max(ans, total)
return ans
```

Any final arrangement of the window differs from the original only in which values crossed the boundary: swaps fully inside or fully outside leave the window multiset unchanged, and each cross swap trades one value out and one in. So an optimal plan is exactly a set of `t <= maxSwaps` window positions whose values are replaced by `t` outside values. For fixed `t`, the maximum is obtained by matching the `t` smallest inside values with the `t` largest outside values, and since both lists are sorted the gains are considered in decreasing order; stopping at the first non-positive gain is optimal for "at most" `t`. Maximizing over all windows gives the answer.

## Complexity

- **Time:** `O(n^2 log n)` - `O(n)` windows, each sorted in `O(n log n)`.
- **Space:** `O(n)` for the copied window and outside lists.

## Edge cases

- `k = 0` or `length = n`: no cross swap is possible, so the answer is the ordinary best fixed-length sum (the whole array when `length = n`).
- Negative values: a gain can still be positive when the outside value is less negative; the `gain <= 0` check handles it.
- All gains non-positive: no swaps are used.
- `length = 1`: with `k >= 1` the answer is the global maximum element.
- Large magnitudes: sums reach `300 * 10^9`, so use 64-bit arithmetic.
