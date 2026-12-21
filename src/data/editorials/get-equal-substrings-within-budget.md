Two strings of equal length and a budget `maxCost`: changing index `i` of `s` into `t[i]` costs `|s[i] - t[i]|`. Find the longest substring whose total conversion cost fits the budget. The naive trap is enumerating all substrings - `O(n^2)` at `n = 10^5` is too many. Costs are per-index and additive, which makes the problem window-shaped; the reference solves it with prefix sums and binary search on the length.

## The key observation

With prefix sums `f[i+1] = f[i] + cost(i)`, the cost of any window `[i, i+x)` is `f[i+x] - f[i]`, computable in constant time. Also "some window of length `x` fits" is monotone in `x`: a sub-window of a fitting window costs no more, since costs are non-negative. A monotone predicate over lengths invites binary search.

## Approach

Build the prefix sums, then binary search the largest feasible length in `[0, n]`. The check scans every window of length `x` and tests its cost against the budget. Use the upper-mid template so the search converges to the largest feasible value.

```text
f[0] = 0
for i in 0 .. n-1:
    f[i+1] = f[i] + abs(s[i] - t[i])
check(x):
    for i in 0 .. n-x:
        if f[i+x] - f[i] <= maxCost: return true
    return false
lo, hi = 0, n
while lo < hi:
    mid = (lo + hi + 1) // 2
    if check(mid): lo = mid
    else: hi = mid - 1
return lo
```

`check(x)` is exactly "a substring of length `x` can be converted within budget", by the prefix-sum identity. Monotonicity means that if length `x` is feasible every shorter length is too, so the binary search converges to the maximum. Length 0 is always feasible, so `lo` is always a valid answer.

## Complexity

- **Time:** `O(n log n)` - about `log n` checks, each scanning `O(n)` windows.
- **Space:** `O(n)` for the prefix sums.

## Edge cases

- `maxCost = 0`: zero-cost characters still count, so runs of equal characters are allowed (the third example returns 1).
- Every position costs more than the budget: answer 0.
- The whole string fits: answer `n`.
- Mixed cheap and expensive positions: the best window may be anywhere, which the check enumerates.
- Negative costs are impossible, which is what guarantees monotonicity.
