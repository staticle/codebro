Given `nums` and `p`, choose `p` disjoint index pairs minimizing the largest `|nums[i] - nums[j]|` among them; the maximum of no pairs is defined as `0`. With `n` up to `10^5` and `p` up to `n/2`, enumerating pairings is exponential, so the trap is greedy pairing on arbitrary indices or brute-force search over the answer. The reference instead asks "can we form `p` pairs with difference at most `d`?" and binary searches the smallest feasible `d`.

## The key observation

Sort the array. Any pairing can be uncrossed without increasing its maximum: if `a <= b <= c <= d` and the pairs are `(a, c)` and `(b, d)`, replacing them with `(a, b)` and `(c, d)` gives differences no larger. Hence some optimal solution uses only neighbours in sorted order, and testing a limit `d` becomes a left-to-right scan: whenever two adjacent values differ by at most `d`, take that pair and skip both.

## Approach

- Sort `nums`.
- `check(d)` scans with `i = 0`: if `nums[i + 1] - nums[i] <= d`, count a pair and advance `i` by 2, otherwise advance by 1. Return whether the count reaches `p`.
- Binary search `d` over `[0, nums[n-1] - nums[0]]` for the first feasible value, using a half-open `[lo, hi)` range with `hi` equal to the inclusive bound plus one. The Python version expresses the same search as `bisect_left(range(max - min + 1), True, key=check)`.

```text
sort(nums)

check(d):
    cnt = 0
    i = 0
    while i < len(nums) - 1:
        if nums[i + 1] - nums[i] <= d:
            cnt += 1
            i += 2
        else:
            i += 1
    return cnt >= p

lo, hi = 0, nums[-1] - nums[0] + 1
while lo < hi:
    mid = (lo + hi) // 2
    if check(mid):
        hi = mid
    else:
        lo = mid + 1
return lo
```

`check` returns the maximum number of disjoint adjacent pairs with difference at most `d`: after taking a pair, skipping both is safe because the left element cannot do better than its immediate successor, and leaving it unpaired never enables more pairs later. Forming more than `p` pairs is fine - keep any `p` of them - so `check` is exactly feasibility. Feasibility is monotone in `d`, since a larger limit only adds candidates, so the binary search converges to the smallest achievable maximum, which is the optimum. The upper bound `max - min` is always feasible: pairing sorted neighbours uses every element and each difference is at most the range.

## Complexity

- **Time:** `O(n log n)` to sort plus `O(n log(max - min))` for the search, each check a linear scan.
- **Space:** `O(1)` extra beyond the sort (or `O(log n)` for its stack).

## Edge cases

- `p = 0`: `check` is true for every `d`, so the search returns `0`, the defined maximum of an empty set.
- Duplicate values: difference `0` becomes attainable.
- `n = 1`: only `p = 0` is valid under the constraints.
- `p = n/2` with even `n`: all elements are paired; the upper bound is still feasible.
- Adjacent differences fit in 32 bits (`nums[i] <= 10^9`), so plain `int` arithmetic suffices.
