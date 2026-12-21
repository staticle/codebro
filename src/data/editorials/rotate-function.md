For an array `nums`, `F(k)` weights the clockwise rotation by one step `k` times with coefficients `0..n-1`, and the task is the maximum over all `n` rotations. The constraint that matters is `n` up to $10^5$: computing each rotation independently is $O(n^2)$, which is too slow. The naive trap is to actually build the rotated arrays. The useful observation is that consecutive rotations are almost the same weighting, so `F(k)` can be derived from `F(k-1)` in constant time.

## Approach

Let `S = sum(nums)` and start from `F(0) = sum(i * nums[i])`. Rotating right by one moves the last element to the front and shifts everything else one position right:

- The element that wrapped loses coefficient `n - 1` and gains `0`: a change of `-(n-1) * x`.
- Every other element gains `1` in coefficient: a total change of `S - x`.

So the net change is `S - n * x`, where `x = nums[n - k]` is the element that wraps on the `k`-th rotation:

$$F(k) = F(k-1) + S - n \cdot nums[n-k]$$

Compute `F(0)`, then iterate `k = 1..n-1`, updating and tracking the maximum.

```text
f = 0; total = 0
for i, v in nums:
    f += i * v
    total += v
ans = f
for k in 1..n-1:
    f = f + total - n * nums[n - k]
    ans = max(ans, f)
return ans
```

By induction, `f` equals `F(k)` after the `k`-th update: the base case is `F(0)`, and the recurrence is exact as derived above - every element's coefficient changes by exactly the stated amount. `ans` starts at `F(0)` and is maximized over every update, so it ends as the maximum of `F(0)..F(n-1)`.

## Complexity

- **Time:** $O(n)$ - one pass to initialize and one update per rotation.
- **Space:** $O(1)$ - a few running values.

## Edge cases

- `n = 1`: the only value is `F(0) = 0`, and the loop does not run.
- Negative values: the maximum may come from a rotation that pushes negatives to low coefficients; taking `max` over all rotations handles it.
- Intermediate values can exceed 32 bits even though the answer fits ($n \cdot |nums[i]|$ terms), so 64-bit arithmetic is the safe choice.
- All zeros: every `F(k)` is zero.
