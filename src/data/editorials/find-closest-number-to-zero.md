Given an integer array `nums`, return the element closest to zero, breaking ties toward the larger value. For `[2,-1,1]`, both `-1` and `1` are at distance 1 and the answer is `1`. With `n <= 1000` and values in `[-10^5, 10^5]`, the naive traps are sorting ascending and taking the first non-negative value (a negative value can be closer: `[-4,-2,1]` has answer `-2`), comparing signed values instead of distances, or resolving ties toward the smaller value and returning `-1` instead of `1`.

## Approach

Scan once, tracking the best value `ans` and its distance `d`. For each `x`, compute `y = abs(x)`; replace the current best when `y < d`, or when `y == d` and `x > ans`. Start with `d = infinity`, which makes the first element always replace the initial placeholder.

```text
ans = 0
d = infinity
for x in nums:
    y = abs(x)
    if y < d or (y == d and x > ans):
        ans = x
        d = y
return ans
```

The invariant after each iteration is that `ans` is the optimal answer for the prefix seen so far: `d` is the minimal absolute value in the prefix, and `ans` is the largest element attaining it. A new `x` with a smaller distance establishes a strictly better pair; with an equal distance only a larger value can improve the answer, exactly matching the tie rule; with a larger distance it cannot matter. Since `abs` is exact for every value in range, no sign handling is needed beyond the operator, and the final state is the answer for the whole array.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)` - two scalars.

## Edge cases

- A zero in the array: distance 0 is unbeatable, and further zeros do not replace it (`0 > 0` is false).
- All negatives, e.g. `[-5,-2]`: returns `-2`, the closest one.
- A tie between `-3` and `3`: returns `3`.
- Single element: returned unchanged.
- Duplicates: harmless, the first occurrence sets the pair and the rest tie without replacing.
- Values at both extremes `-10^5` and `10^5`: `abs` stays in range for a 32-bit signed integer.
