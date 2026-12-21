Find the maximum sum of a non-empty subarray when the array wraps around: a subarray may start near the end and continue at the beginning, but may not use any index twice. The naive ideas fail in instructive ways: duplicating the array and running Kadane without a window limit lets an element be counted twice, and the popular `max(kadane_max, total - kadane_min)` returns `0` for an all-negative array, silently allowing the empty subarray.

## The key observation

A circular subarray is either an ordinary non-wrapping subarray, or the complement of a contiguous middle block that does not contain index `0`. With prefix sums `P0 = 0, ..., Pn`, ordinary subarray sums are `Pj - Pi` with `i < j`, and wrapping ones are `Pn - (Pj - Pi)` where the removed block has `1 <= i < j <= n`. So one pass can track both the smallest prefix seen so far (for the ordinary maximum) and the smallest proper middle block (for the wrapping maximum).

## Approach

Keep `s` = current prefix sum, `pmi` = minimum prefix before the current position, `pmx` = maximum prefix before the current position, `ans` = best ordinary subarray, and `smi` = smallest value of `Pj - Pi` with `i >= 1`. For each element update `s`, then compute the two candidates using the *old* `pmi`/`pmx` before updating them. `pmx` deliberately starts at `-infinity` so that `P0 = 0` is never eligible as the start of the removed block - the wrapped candidate must include index `0` and leave something out. Finish with `max(ans, s - smi)`, where `s` is now `Pn`.

```text
pmi, pmx = 0, -infinity
ans, s, smi = -infinity, 0, +infinity
for x in nums:
    s += x
    ans = max(ans, s - pmi)
    smi = min(smi, s - pmx)
    pmi = min(pmi, s)
    pmx = max(pmx, s)
return max(ans, s - smi)
```

`ans` is Kadane's recurrence written with prefix minima, so it is the best non-wrapping sum. `smi` is the minimum of `Pj - Pi` over `1 <= i < j`, so `Pn - smi` is the best wrapping sum. Every circular subarray falls into one of those cases, so the final maximum is exact - and since `ans` is always a non-empty subarray, the all-negative case returns the largest element rather than `0`.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(1)` - a handful of scalars.

## Edge cases

- All negative (`[-3,-2,-3]`): the answer is `-2`; the wrapping candidate is discarded because `ans` is larger.
- Single element: `ans` equals that element on the first step.
- All positive: the whole array wraps, giving the total sum.
- `[5,-3,5]`: the best is the wrapping `5 + 5 = 10`.
- Zeros: they never hurt, so wrapping across them is fine.
