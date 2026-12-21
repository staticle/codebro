You are given an integer array `nums` and a budget `k`: each element may be changed once by any integer offset in `[-k, k]`, and the score is the difference between the largest and smallest final values. Return the smallest achievable score. With `n` up to `10^4` there are far too many offset combinations to try, and searching over a candidate score would work but is unnecessary - the answer depends only on the two extreme elements, not on the whole array.

## The key observation

The maximum can only decrease by `k` and the minimum can only increase by `k`. So for `M = max(nums)` and `m = min(nums)`, every possible final array satisfies `max >= M - k` and `min <= m + k`, giving a lower bound of `max(0, M - m - 2k)`.

That bound is also reachable. If `M - m >= 2k`, move `M` down by `k` and `m` up by `k`; every other value lies in `[m, M]` and can be nudged into `[m + k, M - k]` with a move of at most `k`. If `M - m < 2k`, the intervals `[v - k, v + k]` all share the point `M - k`, so every element can be made equal and the score is `0`.

## Approach

One pass computes the minimum and maximum, then the formula is applied directly.

```text
m = min(nums)
M = max(nums)
return max(0, M - m - 2*k)
```

The returned value is exactly the lower bound above, and the construction shows it is attained, so it is optimal. Nothing else in the array can matter: any element strictly between `m` and `M` can always be moved inside the final range without affecting either extreme.

## Complexity

- **Time:** `O(n)` - a single scan for the two extremes.
- **Space:** `O(1)` - only two running values.

## Edge cases

- `nums = [1], k = 0`: one element, score `0`.
- `k = 0`: no moves allowed, the answer is the original range `M - m`.
- `M - m <= 2k`: all values can be equalized, answer `0` (e.g. `[1,3,6]` with `k = 3`).
- Very large `k`: `M - m - 2k` is negative and the clamp returns `0`.
- All elements equal: `M - m = 0`, answer `0`.
