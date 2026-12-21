We may place `k` new gas stations anywhere on the x-axis between existing stations and want to minimize the largest gap between adjacent stations afterward. The positions are sorted and continuous, so the answer is a real number, not an index - that rules out trying every integer split. The naive trap is a greedy that repeatedly halves the currently largest gap: it looks right but is not optimal when `k` is small relative to several nearly equal gaps, and it costs `O(k log n)` anyway with `k` up to $10^6$.

## The key observation

"Can we achieve maximum gap at most `x`?" is monotone in `x`: if `x` works, every larger `x` works. That makes the answer the threshold of a feasibility predicate, which binary search can locate to within $10^{-6}$.

For a gap of length `d`, cutting it into pieces of length at most `x` needs at least `floor(d / x)` new stations: with `q = floor(d/x)` stations we get `q + 1` pieces and `d / (q + 1) < x`. Summing over gaps, if the total is at most `k`, the split is achievable.

## Approach

- Binary search `x` in `[0, 10^8]` (the maximum coordinate range).
- For a midpoint, sum `floor((stations[i+1] - stations[i]) / x)` over consecutive pairs; `x = 0` is never probed because the interval stays positive.
- If the sum is at most `k`, the answer is at most `x`: move the right end down. Otherwise move the left end up.
- Stop when the interval is at most $10^{-6}$ and return the left end.

```text
check(x):
    return sum(floor((b - a) / x) for a, b in consecutive pairs) <= k

left = 0; right = 1e8
while right - left > 1e-6:
    mid = (left + right) / 2
    if check(mid): right = mid
    else: left = mid
return left
```

The predicate's threshold is exactly the optimal penalty. If `x` passes, the split above shows `x` is feasible, so the answer is at most `x`. If `x` exceeds the answer `D`, take an optimal split at `D` with `p_i` pieces in gap `i`; then `d_i / x < p_i`, so `floor(d_i / x) <= p_i - 1` and the total is at most `k`, so `x` passes. The two directions pin the threshold to `D`, and the loop returns a value within $10^{-6}$ of it, matching the accepted tolerance.

## Complexity

- **Time:** `O(n log(R / eps))` - about 60 iterations of an `O(n)` check for `R = 10^8` and `eps = 10^{-6}`.
- **Space:** `O(1)` extra.

## Edge cases

- `k` larger than needed: the answer can be smaller than any original gap, approaching 0.
- One very long gap and several short ones: binary search distributes stations optimally without greedy mistakes.
- A gap exactly divisible by `x`: `floor` counts one extra station, but the threshold argument above shows this does not move the answer beyond the tolerance.
- Duplicate-free, strictly increasing stations mean every gap is positive, so division is safe.
