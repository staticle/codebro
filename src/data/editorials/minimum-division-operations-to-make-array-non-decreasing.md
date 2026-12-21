Each operation replaces one element by dividing it by its greatest proper divisor. The array must become non-decreasing, with up to `10^5` elements of size up to `10^6`, and some arrays simply cannot be fixed. Searching over operation sequences is huge, but the operation is far more rigid than it looks, and that rigidity collapses the search to a single greedy pass.

## The key observation

For `x > 1`, the greatest proper divisor is `x / spf(x)`, where `spf` is the smallest prime factor - dividing by it leaves exactly `spf(x)`. So one operation turns a composite into a prime, and primes never change, since their greatest proper divisor is 1. Every element therefore has at most two reachable values: itself and its smallest prime factor. A sieve computes `spf` for all values up to `10^6`.

## Approach

Walk from right to left, keeping the suffix non-decreasing and each element as large as possible. If `nums[i] <= nums[i+1]`, leave it - reducing it would only tighten the constraint for `i-1`. Otherwise it must be reduced, and the only option is `spf(nums[i])`; if that still exceeds `nums[i+1]`, return `-1`. Count one operation per forced reduction.

```text
spf = smallest prime factor sieve up to max(nums)
ops = 0
for i = n-2 down to 0:
    if nums[i] > nums[i+1]:
        nums[i] = spf[nums[i]]
        if nums[i] > nums[i+1]: return -1
        ops += 1
return ops
```

The greedy invariant is that after processing index `i`, `nums[i..n-1]` is non-decreasing and `nums[i]` is the largest reachable value that still satisfies the suffix. Keeping an element when possible is safe because a larger left value only relaxes the constraint on `i-1`. When it must shrink, `spf` is the unique remaining reachable value, so failure means no valid final array exists - there is no alternative choice to backtrack to.

## Complexity

- **Time:** `O(M log log M + n)` - the sieve over `M = max(nums) <= 10^6`, then one pass.
- **Space:** `O(M)` for the smallest-prime-factor table.

## Edge cases

- Already non-decreasing: zero operations.
- A prime stuck above its right neighbor: impossible, e.g. `[7,7,6]`.
- `1` never needs an operation - it is already minimal.
- Duplicates are fine; only strict descents trigger a reduction.
- `n = 1` - the loop is empty and the answer is 0.
