Each index may be used at most once, and using it means subtracting a prime strictly smaller than its current value. The goal is a strictly increasing array. With `n, nums[i] <= 1000` there are only 168 primes below 1000, but trying them per element with backtracking is still exponential. The subtle trap is direction: processing left to right and greedily shrinking each element can strand the next one, because an element may only decrease - nothing can be raised. The rightmost value is the least constrained, so the reference fixes it first and works leftward.

## Approach

Precompute the primes up to `max(nums)` by trial division against the primes already found (the JavaScript version generates primes up to 1000, the constraint maximum). Leave `nums[n-1]` untouched: it has no successor, and lowering it could only tighten the bound for `nums[n-2]`.

For `i` from `n-2` down to `0`: if `nums[i] < nums[i+1]` already, do nothing - keeping it large is best for the element to its left. Otherwise we must subtract a prime `p` with `nums[i] - p < nums[i+1]`, i.e. `p > nums[i] - nums[i+1]`, and `p < nums[i]`. Binary-search the smallest prime strictly greater than the difference. If none exists, or it is not below `nums[i]`, return false; otherwise subtract it.

```text
primes = all primes <= max(nums)
for i = n - 2 down to 0:
    if nums[i] < nums[i + 1]:
        continue
    j = first index with primes[j] > nums[i] - nums[i + 1]
    if j == len(primes) or primes[j] >= nums[i]:
        return false
    nums[i] -= primes[j]
return true
```

Choosing the smallest valid prime leaves `nums[i]` as large as possible, which is exactly what position `i-1` needs - a larger bound is never worse. Inductively, the greedy keeps each position maximal among achievable values: the last position is maximal trivially; if `nums[i+1]` is maximal and `nums[i]` is already smaller, no change is best; otherwise any solution must pick some valid prime, and the smallest one yields the largest result. If the greedy finds no valid prime against the maximal bound, no smaller bound could help, so it fails exactly when no solution exists.

## Complexity

- **Time:** `O(M * pi(M) + n log pi(M))` for `M = max(nums)` - trial-division prime construction (tiny for 1000), then one binary search per element.
- **Space:** `O(pi(M))` for the prime list.

## Edge cases

- `n = 1`: the loop is empty, answer true.
- Already strictly increasing: true with no operations.
- `[2, 1]`: no prime below 2 exists, so false.
- `[3, 2]`: subtract 2 from 3 to get 1, true.
- Equal neighbors: must subtract, since strict increase is required.
- Value 1 can never change - no prime is below it - so it must already be smaller than its successor.
- A required prime larger than any available one: false.
