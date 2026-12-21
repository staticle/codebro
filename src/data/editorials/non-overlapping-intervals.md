We must remove the fewest intervals so that the rest are pairwise non-overlapping; intervals that only touch at an endpoint are fine. Equivalently, keep as many intervals as possible. The naive traps are to remove the longest interval first, to sort by start and greedily keep intervals - both can be beaten by a counterexample - or to write an exponential subset check.

## The key observation

This is activity selection: among the intervals, the one that ends earliest leaves the most room for everything after it. Sorting by end time and keeping an interval whenever it starts at or after the end of the last kept one is optimal.

## Approach

Sort the intervals by end. Sweep with `lastEnd`, the end of the last kept interval, initially $-\infty$. For each interval `(l, r)` in that order, keep it if `lastEnd <= l`, then set `lastEnd = r`. The number removed is `n - kept`.

```text
sort intervals by end ascending
kept = 0
lastEnd = -infinity
for (l, r) in intervals:
    if lastEnd <= l:
        kept += 1
        lastEnd = r
return len(intervals) - kept
```

The `<=` is essential: `[1,2]` and `[2,3]` do not overlap.

Why greedy is optimal: let $I$ be the earliest-ending interval. Take any optimal solution and its first interval $J$: since $I$ ends no later than $J$, swapping $J$ for $I$ keeps every later interval compatible, so some optimal solution starts with $I$. Repeating the argument on the remaining intervals (those starting at or after $I$'s end) shows the greedy keeps at least as many as any solution. The greedy set is compatible by construction, so it is a maximum.

## Complexity

- **Time:** $O(n \log n)$ - the sort dominates.
- **Space:** $O(1)$ beyond the sort.

## Edge cases

- Touching intervals `[1,2]`, `[2,3]`: 0 removals.
- All identical intervals: $n-1$ removals.
- A single interval: 0.
- Already disjoint: 0.
- Negative endpoints: the $-\infty$ sentinel handles them.
- Equal end times: any order among them works, the first one is kept.
