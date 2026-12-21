Given `nums`, return the length of the longest subarray whose first element is strictly greater than its last element, or `0` if none exists. With `n` up to 10^5, checking every pair of endpoints is the naive `O(n^2)` trap: for each start, the best end is not simply the furthest one, because the condition compares values, not positions. Note the strictness: equal endpoints do not count, and a plain non-increasing prefix is not what is being asked for.

## The key observation

Fix the value `x` of the subarray's last element. The best subarray with last value `x` ends at the last occurrence of `x` and starts at the earliest index holding a value strictly greater than `x`. If positions are grouped by value, then sweeping the distinct values from largest to smallest lets you maintain that earliest greater index `k`: before handling `x`, `k` is the minimum index over all values greater than `x`.

## Approach

- Build a map from each value to the list of its indices (naturally sorted, since the array is scanned left to right).
- Start with `k = infinity` and `ans = 0`.
- Visit the distinct values in decreasing order. For value `x`, the candidate length is `last index of x - k + 1`; take the maximum with `ans`. Then lower `k` to the first index of `x`, so the invariant holds for the next, smaller value.

```text
d = map value -> list of indices
ans = 0
k = infinity
for x in distinct values of nums, in decreasing order:
    ans = max(ans, d[x][-1] - k + 1)
    k = min(k, d[x][0])
return ans
```

## Correctness

Before `x` is processed, the invariant says `k` is the smallest index of any element with value greater than `x` (or `infinity` if there is none). The candidate `d[x][-1] - k + 1` describes a valid subarray whenever it is positive, because `nums[k] > x` and `k < d[x][-1]`.

For a bound, take any semi-decreasing subarray with last index `j` and last value `x`. Its first index `i` satisfies `nums[i] > x`, so `i >= k`, and `j <= d[x][-1]`. Its length is therefore at most `d[x][-1] - k + 1`, the candidate considered for `x`. Every semi-decreasing subarray has some last value, so the maximum over all values is exact. When `x` is the largest value, `k` is `infinity` and the candidate is negative, which `ans` ignores, leaving the required `0`.

## Complexity

- **Time:** `O(n log n)` - grouping is linear; sorting the distinct values is at most `O(n log n)`.
- **Space:** `O(n)` for the index groups.

## Edge cases

- Strictly increasing array: no first element is greater than a later last element, answer `0`.
- Single element, or all elements equal: answer `0`.
- Duplicates: only the first and last occurrence of each value matter, which the groups provide.
- Negative values: only comparisons are used, so they are handled like any others.
