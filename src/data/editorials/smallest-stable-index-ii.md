The instability score of index `i` is `max(nums[0..i]) - min(nums[i..n - 1])`; an index is stable when its score is at most `k`, and the task returns the smallest stable index or `-1`. Now `n` reaches `10^5`, which is where the naive trap bites: recomputing the prefix maximum and suffix minimum from scratch at every index is `O(n^2)` - up to `10^10` operations - far too slow.

## Approach

Both sides of the score are prefix/suffix aggregates, so compute the suffix minima once in a backward pass, then sweep forward keeping a running maximum. The score at index `i` is exactly `left - right[i]` when the sweep reaches `i`; return the first index whose score is at most `k`, and `-1` if none exists.

```text
n = len(nums)
right = [0] * n
right[n-1] = nums[n-1]
for i from n-2 down to 0:
    right[i] = min(right[i+1], nums[i])

left = 0
for i, x in enumerate(nums):
    left = max(left, x)
    if left - right[i] <= k:
        return i
return -1
```

Correctness: by backward induction, `right[i] = min(nums[i..n-1])` - the base is `right[n-1] = nums[n-1]`, and each step takes `min(right[i+1], nums[i])`, which is precisely the minimum of the suffix extended by `nums[i]`. In the forward sweep, `left` is updated with `nums[i]` before the test, so it equals `max(nums[0..i])` and `left - right[i]` is the instability score of index `i` exactly. The sweep returns the first satisfying index, which is the smallest by construction; falling off the end means no index is stable.

## Complexity

- **Time:** `O(n)` - two linear passes, no per-index recomputation.
- **Space:** `O(n)` for the suffix array.

## Edge cases

- A single element: the score is `nums[0] - nums[0] = 0 <= k`, so the answer is `0`.
- `k = 0`: stable indices are exactly those where the prefix maximum equals the suffix minimum.
- No stable index: return `-1`, e.g. `[3, 2, 1]` with `k = 1` where every score is 2.
- A sorted-ascending array: every score is `0` (prefix max and suffix min are both `nums[i]`), so index `0` is stable for any `k`.
- Values up to `10^9` and `k` up to `10^9`: differences fit in ordinary integers; no overflow concern in the languages used.
