You are given a list of meeting intervals `[start, end]` and must decide whether one person can attend all of them - that is, whether no two intervals overlap. An interval that ends exactly when another starts is fine: `[0, 2]` and `[2, 5]` do not overlap. With up to $10^4$ intervals, the naive trap is comparing every pair, which is $O(n^2)$, or merging intervals first even though the question only asks for a yes/no answer. The only structure the input has is the order of the start times, and that is enough.

## Approach

Sort the intervals by start time; the reference's comparator sorts on `intervals[i][0]`, and Python's default tuple sort produces the same order. After sorting, scan consecutive pairs once: if the previous interval's end is strictly greater than the current interval's start, they overlap, so return `false`. If the scan finishes, return `true`.

Checking only neighbors is sufficient because of a chain argument: if every adjacent pair is disjoint, then `end[k] <= start[k+1]` and `start[k+1] <= end[k+1]` for every `k`, so by transitivity `end[i] <= start[j]` for all `i < j`. No pair overlaps. Taking the contrapositive, any overlapping pair implies an overlapping adjacent pair, and sorting makes that pair adjacent.

```text
sort intervals by start
for i from 1 to n - 1:
    if intervals[i - 1].end > intervals[i].start:
        return false
return true
```

The invariant is that after sorting, a conflict anywhere would have to surface between neighbors, so the scan cannot miss one. The strict comparison is what allows touching meetings.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the scan.
- **Space:** `O(1)` beyond the sort's own storage (`O(log n)` stack for a typical in-place sort).

## Edge cases

- Empty input: returns `true` vacuously; there is nothing to attend.
- A single meeting: `true`.
- Touching intervals such as `[[1, 3], [3, 5]]`: `true`, because the comparison is strict.
- Nested or identical intervals such as `[[1, 10], [2, 3]]`: `false`; sorting puts them adjacent.
- Several meetings sharing a start time: sorting orders them by end, and the adjacent check still catches the overlap.
