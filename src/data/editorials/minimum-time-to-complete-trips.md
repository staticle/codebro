Buses with per-trip times `time[i]` run independently and back to back. Given `totalTrips`, find the smallest time $t$ by which the fleet has completed at least that many trips. With up to $10^5$ buses and $10^7$ trips, simulating trip by trip can take $10^{12}$ steps. The naive traps are a heap simulation of the next finishing bus, or assuming the trips split evenly across buses - both far too slow or simply wrong.

## The key observation

At time $t$, bus $i$ has completed exactly $\lfloor t / time[i] \rfloor$ trips, so the fleet total $trips(t)=\sum_i \lfloor t/time[i] \rfloor$ is non-decreasing in $t$. "At least `totalTrips` by time $t$" is therefore a monotone predicate, and the answer is its first true value - a binary search. A safe upper bound is $min(time) \cdot totalTrips$: the fastest bus alone finishes everything by then.

## Approach

Binary search on $t$ in $[1, min(time) \cdot totalTrips]$. For a midpoint, count trips with one pass over `time`; if the count reaches `totalTrips`, shrink the right half, otherwise raise the left. The Python reference expresses the same search as `bisect_left(range(mx), totalTrips, key=...)`, which searches $[0, mx)$ and returns $mx$ when no smaller value satisfies the predicate - exactly the upper bound in that case.

```text
lo = 1
hi = min(time) * totalTrips
while lo < hi:
    mid = (lo + hi) // 2
    trips = 0
    for v in time:
        trips += mid // v
    if trips >= totalTrips:
        hi = mid
    else:
        lo = mid + 1
return lo
```

Invariant: the answer always lies in $[lo, hi]$. Initially the predicate is false below $1$ and true at the upper bound, so this holds. Each step evaluates `mid`: if it satisfies the predicate, the answer is at most `mid` and `hi` becomes `mid`; otherwise the answer is greater and `lo` becomes `mid + 1`. When `lo == hi` the single remaining candidate is the answer. The division counts are exact because a bus can only complete whole trips.

## Complexity

- **Time:** $O(n \log(min(time) \cdot totalTrips))$ - each of the logarithmically many steps scans all buses once.
- **Space:** $O(1)$ - two bounds and a counter.

## Edge cases

- One bus: the answer is `time[0] * totalTrips`.
- `totalTrips = 1`: the answer is `min(time)`.
- All buses identical: the answer is `time[0] * ceil(totalTrips / n)`.
- Very large products: `min(time) * totalTrips` can reach $10^{12}$, exceeding 32-bit range, so use 64-bit arithmetic for the bounds and the trip counter.
- Slow buses: they simply contribute nothing until $t$ grows, which the count handles without special cases.
- Answer exactly at the upper bound: happens when the fastest bus must do all the work.
