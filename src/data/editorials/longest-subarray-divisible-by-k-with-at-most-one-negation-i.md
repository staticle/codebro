Given `nums` and `k`, a subarray is valid when its sum is divisible by `k` or becomes divisible after negating one of its elements. Return the longest valid subarray. With `n <= 1000`, an `O(n^2)` solution is expected. The naive traps are checking every subarray against every possible negation inside it, which is `O(n^3)`, and forgetting the no-negation case.

## The key observation

There are only `n + 1` arrays to consider: the original and each version with exactly one element negated. Any valid subarray is a subarray with sum divisible by `k` in one of these arrays - if it needs no negation, the original covers it; if negating its element `i` fixes it, the array with `nums[i]` negated covers it. Conversely, a subarray with sum divisible by `k` in a negated array is valid: it uses at most that one negation, and a negation outside the subarray changes nothing. So the answer is the maximum over all `n + 1` arrays of the longest subarray whose sum is divisible by `k`.

## Approach

For a fixed array, find the longest subarray with sum divisible by `k` using prefix remainders. Let `s` be the running prefix sum modulo `k`. A subarray between two equal prefix remainders has a sum divisible by `k`, so keep a map from remainder to its first index, seeded with `0 -> -1` for the empty prefix. At index `i`, if remainder `s` was seen at `j`, the length is `i - j`; otherwise record `i`. Run this for the original array and, one at a time, for each array with a single element negated, restoring the element afterwards.

```text
best(a):
    first = {0: -1}
    s = 0, res = 0
    for i, x in enumerate(a):
        s = (s + x) mod k
        if s in first: res = max(res, i - first[s])
        else: first[s] = i
    return res

ans = best(nums)
for i in 0..n-1:
    nums[i] = -nums[i]
    ans = max(ans, best(nums))
    nums[i] = -nums[i]
return ans
```

For a fixed array, two prefixes ending at `j < i` have equal remainder exactly when the subarray `(j, i]` sums to a multiple of `k`; storing the earliest `j` maximizes the length for each right end, so `best` returns the longest divisible subarray. The outer loop covers every possible negated element plus the original, and every valid subarray is divisible in at least one of those arrays, so the maximum is exactly the answer.

## Complexity

- **Time:** `O(n)` per call, `n + 1` calls, so `O(n^2)`.
- **Space:** `O(n)` for the remainder map (at most `n + 1` keys).

## Edge cases

- `k = 1`: every subarray is divisible, so the answer is `n`.
- A subarray that does not contain the negated element is counted repeatedly; harmless.
- Zeros are always divisible, and negating them changes nothing.
- Negative numbers: remainders must be normalized (Python's `%` already is; other languages need care).
- A single element: 1 exactly when `nums[0] % k == 0`, since `x` and `-x` have the same divisibility.
- No valid subarray: returns 0. The empty subarray is not considered, since `res` starts at 0.
