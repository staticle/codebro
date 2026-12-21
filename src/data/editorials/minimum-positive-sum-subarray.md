Find the smallest subarray sum that is strictly positive among subarrays whose length is between `l` and `r`. With `n <= 100` the constraints are tiny, and that is the point: the obvious sliding window does not work here. Negative values destroy the monotonicity that two pointers rely on, and "minimize the sum subject to sum > 0" is not a property Kadane's recurrence tracks. Enumerating all subarrays is both correct and fast enough.

## Approach

For each start `i`, extend the end `j` and carry the running sum `s`. Whenever the length `j - i + 1` lies in `[l, r]` and `s > 0`, update the best answer. Return -1 if no candidate was found.

```text
best = infinity
for i in 0..n-1:
    s = 0
    for j in i..n-1:
        s += nums[j]
        len = j - i + 1
        if l <= len <= r and s > 0:
            best = min(best, s)
return best == infinity ? -1 : best
```

Every subarray is examined exactly once - identified by its start and end - and the guard admits exactly the valid ones, so the minimum taken is the minimum over all valid subarrays, and -1 is returned exactly when that set is empty. A prefix-sum formulation would compute the same sums as `prefix[j + 1] - prefix[i]`; carrying the running sum instead avoids the extra array and is equally `O(n^2)`. Given the tiny bound, this exhaustive scan is the simplest correct solution - no window heuristic is needed.

## Complexity

- **Time:** `O(n^2)` - about `n(n+1)/2` subarray sums, at most roughly 5000 for `n = 100`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- No positive-sum subarray in range: -1.
- `l = r`: only one length is considered.
- Zero sums: not positive, so they are rejected (and a zero-length subarray is not allowed anyway).
- All elements positive: the answer is the smallest window sum, which the enumeration still finds.
- All negative: -1.
- `n = 1`, `nums = [5]`, `l = r = 1`: 5.
