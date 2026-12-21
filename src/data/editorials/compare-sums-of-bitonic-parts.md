A bitonic array strictly increases to a peak and then strictly decreases; the peak belongs to both the ascending part and the descending part. Compare the sum of the ascending part (`nums[0..peak]`) with the sum of the descending part (`nums[peak..n-1]`) and return `0`, `1` or `-1`. With $n$ up to $10^5$, finding the peak and summing each side in two loops is fine too, but the reference solution does it in a single pass by keeping a running balance instead of two sums.

## The key observation

Let $P_i$ be the prefix sum `nums[0..i]` and $T$ the total. If the peak is `nums[i]`, the ascending sum is $P_i$ and the descending sum is $T - P_{i-1}$ (the suffix starting at the peak). The two are maintained incrementally: start with the ascending part holding `nums[0]` and the descending part holding the total, and move each ascending pair `(a, b)` over - add `b` to the left, subtract `a` from the right - until the first strictly decreasing pair reveals the peak. The peak is never double-subtracted because the right side is tracked as "total minus the prefix strictly before the current pair".

## Approach

- Set `l = nums[0]` and `r = sum(nums)`.
- Walk adjacent pairs `(a, b)`; while `a <= b` (still climbing), do `l += b`, `r -= a`.
- The first pair with `a > b` ends the climb, so `nums[i]` (the `a`) is the peak.
- Compare `l` and `r`: `-1` if equal, `0` if `l > r`, else `1`.

```text
l = nums[0], r = sum(nums)
for (a, b) in adjacent pairs of nums:
    if a > b:
        break
    l += b
    r -= a
if l == r: return -1
return 0 if l > r else 1
```

The invariant is that before examining pair `(nums[i], nums[i+1])`, `l` equals `nums[0..i]`'s sum and `r` equals `T` minus `nums[0..i-1]`'s sum. When the loop breaks at the first descent, the peak is `nums[i]`, so `l` is exactly the ascending sum and `r = T - nums[0..i-1]` is exactly the suffix from the peak down. If the array never descends, every pair is consumed: `l = T` and `r = nums[n-1]`, which is still the correct peak-at-the-end split. Both sums count the peak once each, matching the problem's definition.

## Complexity

- **Time:** $O(n)$ - one pass of pairs plus one sum.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- Peak at the end (strictly increasing): the loop consumes all pairs, ascending is the whole array.
- Peak at index 0 (strictly decreasing): the loop breaks at the first pair; `l` stays `nums[0]`.
- Equal sums: `-1`, e.g. `[1, 2, 4, 3]`.
- Sums up to $10^5 \cdot 10^9 = 10^{14}$: use 64-bit integers in typed languages.
- `n = 3` minimum: the peak is always a real interior or endpoint element.