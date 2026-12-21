The instability score of index `i` is `max(nums[0..i]) - min(nums[i..n - 1])`; an index is stable when its score is at most `k`, and the task returns the smallest stable index or `-1`. Here `n` is at most 100, so even a quadratic scan over every index would fit - but the reference solution is already a single linear pass, the same code that the larger variant needs, and the naive trap of recomputing the prefix maximum and suffix minimum from scratch at each index is worth avoiding regardless.

## Approach

Precompute a suffix-minimum array in one backward pass, then sweep forward keeping a running maximum. The score at index `i` is exactly `left - right[i]` at the moment the sweep reaches `i`; return the first index whose score is at most `k`, and `-1` if the sweep finishes without one.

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

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(n)` for the suffix array.

## Edge cases

- A single element: the score is `nums[0] - nums[0] = 0 <= k`, so the answer is `0`.
- `k = 0`: stable indices are exactly those where the prefix maximum equals the suffix minimum.
- No stable index: return `-1`, e.g. `[3, 2, 1]` with `k = 1` where every score is 2.
- Duplicates and zeros change nothing; values up to `10^9` fit in ordinary integers.
- The last index always has score `max(nums) - nums[n-1]`, which can still exceed `k`.
