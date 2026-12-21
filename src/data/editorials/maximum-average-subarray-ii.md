The window may now have any length at least `k`, and values can be negative, so the best window need not have length `k`. For example, `[100, -1000, 100, 100]` with `k = 3` averages `-175` overall, better than either length-3 window's `-266.67`. Enumerating all `O(n^2)` windows is too slow for `n = 10^4`. The reference instead binary-searches the answer and tests a candidate average in linear time.

## The key observation

For a fixed candidate `v`, ask: is there a subarray of length at least `k` whose average is at least `v`? Subtract `v` from every element. A window has average at least `v` exactly when its transformed sum is nonnegative. With prefix sums `P` of the transformed array, this asks for indices `l, r` with `r - l >= k` and `P[r] - P[l] >= 0`, i.e. `P[r] >= min P[l]` over `l <= r - k`. So scan `r`, keeping a running minimum of prefixes far enough behind. The predicate is monotone in `v`, so binary search applies.

## Approach

- `check(v)`: start with `s = P[k]`, the first length-`k` window; if it is nonnegative, return true.
- Keep `t = P[i-k+1]`, the prefix just before the window, and `mn`, the minimum prefix seen at distance at least `k`. At index `i`, `s` becomes `P[i+1]`; if `s >= mn`, a valid window ends at `i+1`.
- Binary search `v` in `[min(nums), max(nums)]`: move the lower bound up when `check(mid)` succeeds, otherwise the upper bound down, until the interval is below `1e-5`.

```text
check(v):
    s = sum(nums[0..k-1]) - k*v
    if s >= 0: return true
    t = 0; mn = 0
    for i = k .. n-1:
        s += nums[i] - v
        t += nums[i-k] - v
        mn = min(mn, t)
        if s >= mn: return true
    return false

lo = min(nums); hi = max(nums)
while hi - lo >= 1e-5:
    mid = (lo + hi) / 2
    if check(mid): lo = mid
    else: hi = mid
return lo
```

Inside `check`, `s` is `P[i+1]` and `t` is `P[i-k+1]`, so after the update `mn` is the minimum of `P[0..i-k+1]`. The test `s >= mn` is therefore exactly `P[r] >= P[l]` for some `l <= r-k`, i.e. some window of length at least `k` has nonnegative transformed sum, meaning average at least `v`. The initial check covers the first length-`k` window (`l = 0`, `r = k`); every later window, of any allowed length, is found when `r` reaches its end. The binary search keeps the true answer in `[lo, hi]`: a successful check makes `lo` feasible, a failed one makes `hi` a strict upper bound, and every window average lies between the minimum and maximum element. Once the interval is below `1e-5`, `lo` is within tolerance.

## Complexity

- **Time:** `O(n * log((max - min) / eps))` - each check is `O(n)` and about 31 halvings suffice for the constraints.
- **Space:** `O(1)` - a few running sums and bounds.

## Edge cases

- `k = n`: only the whole array qualifies; the initial check decides every step and the search converges to its average.
- `k = 1`: the answer is `max(nums)`, since no window average can exceed its largest element.
- All elements equal: `lo = hi`, the loop is skipped and that value is returned.
- All negative: the bounds are negative and the search still works.
- Longer windows: with negatives, a window longer than `k` can beat every length-`k` window.
- Precision: a fixed number of halvings (say 60) is an alternative to the `1e-5` stopping rule.
