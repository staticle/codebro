Start with an empty `ans` and repeat until `nums` is empty: take every distinct value currently present, remove one occurrence of each, and append them to `ans` in ascending order. Return the final `ans`. With `n <= 100` any faithful simulation is fast enough. The naive trap is to sort `nums` and group equal values together: the process is round-based and interleaves values. For `[7,7,4,4,4]` the answer is `[4,7,4,7,4]`, not `[4,4,4,7,7]`.

## Approach

Count occurrences of each value. Each round is exactly one ascending pass over the values that still have a positive count: append `x` and decrement `cnt[x]` for every such `x`. Repeat the pass until `ans` has `n` elements. The maximum value bounds the scan and the maximum frequency bounds the number of rounds, so the whole simulation is at most `100 * 100` steps.

```text
mx = max(nums)
cnt[x] = occurrences of x in nums
ans = []
while len(ans) < len(nums):
    for x in 1..mx:
        if cnt[x] > 0:
            append x to ans
            cnt[x] -= 1
return ans
```

At the start of round `t` (0-indexed), `cnt[x] = max(0, total[x] - t)`: each completed round decremented every positive count exactly once, by induction. Therefore `{x : cnt[x] > 0}` is exactly the set of distinct values still present, and the ascending pass appends exactly those values in the required order - precisely one round of the specified operation. After `max(total)` rounds every count is zero and `ans` holds all `n` elements, so the produced array is exactly the process's output.

## Complexity

- **Time:** `O(mx * f + n)`, where `mx` is the maximum value and `f` the maximum frequency - both at most 100.
- **Space:** `O(mx + n)` for the counts and the output.

## Edge cases

- All values equal: each round emits one element, so the value repeats.
- All values distinct: a single ascending round returns the sorted array.
- One element: one round with one value.
- Different multiplicities: rounds continue while the longest count lasts, as in `[4,4,4,7,7]` giving `[4,7,4,7,4]`.
- Values start at 1, so index 0 of the count array is unused.
- Maximum value 100: the fixed scan bound is fine; a sparse map would also work but is unnecessary.
