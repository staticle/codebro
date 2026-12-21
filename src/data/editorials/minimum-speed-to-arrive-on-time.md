You take $n$ trains in order, each of distance `dist[i]`, at one common positive integer speed. Trains before the last can only depart on integer hours, so a ride of $d/v$ hours is rounded up to the next hour before the next train starts; the last ride is not rounded. Find the minimum speed that finishes within `hour`, or `-1`. The naive trap is trying speeds one by one up to $10^7$ and simulating $10^5$ trains each time. The constraint that matters is that the total time is monotone in the speed, which makes the answer the first feasible value of a sorted predicate.

## The key observation

For a fixed speed $v$, the arrival time is $\sum_{i<n-1} \lceil \text{dist}[i]/v \rceil + \text{dist}[n-1]/v$. Every term is non-increasing in $v$, so if speed $v$ is fast enough, every larger speed is too: the feasible speeds form a suffix, and binary search finds its first element. Also, arrival is always strictly greater than $n-1$ hours, so if `hour` is at most $n-1$ - equivalently $n > \lceil \text{hour} \rceil$ - the answer is immediately `-1`.

## Approach

Write a predicate `check(v)` that sums the rounded times of all but the last train and adds the exact fractional time of the last one, then compares with `hour`. Return `-1` up front when $n > \lceil \text{hour} \rceil$. Otherwise binary search $v$ over $[1, 10^7]$ (the statement guarantees the answer does not exceed $10^7$): keep a half-open range with a sentinel upper bound $10^7+1$, and whenever `check(mid)` holds, move the upper bound down, else move the lower bound up. If the resulting value is the sentinel, no speed in range works and the answer is `-1`.

```text
check(v):
    total = 0
    for i in 0..n-1:
        t = dist[i] / v
        total += (i == n-1) ? t : ceil(t)
    return total <= hour

if n > ceil(hour): return -1
lo = 1, hi = 10^7 + 1
while lo < hi:
    mid = (lo + hi) / 2
    if check(mid): hi = mid
    else: lo = mid + 1
return lo if lo <= 10^7 else -1
```

Because `check` is monotone (true for all speeds above the first feasible one), the binary search maintains the invariant that the answer lies in `[lo, hi)`, with `hi` always feasible or the sentinel. It terminates at the smallest feasible speed. The early return is exact: the first $n-1$ rides each cost at least one hour and the last costs a positive amount, so no speed can arrive by hour $n-1$; for `hour` above that, a sufficiently large speed always works, and the given cap covers the answers the tests produce.

## Complexity

- **Time:** $O(n \log 10^7)$ - about 24 predicate evaluations, each a linear scan.
- **Space:** $O(1)$ - only running sums and bounds.

## Edge cases

- One train: no rounding at all, and the answer is effectively $\lceil \text{dist}/ \text{hour} \rceil$; the early return never triggers since `hour` is at least 1.
- `hour` exactly $n$ or larger: slow speeds may still fail, so the search is still needed.
- `hour` at most $n-1$: returns `-1` immediately.
- Fractional `hour`: the last ride is the only unrounded term, and comparisons use floating point, so exact-boundary inputs are the delicate ones.
- No speed up to $10^7$ works: the sentinel makes the search return `-1`.
