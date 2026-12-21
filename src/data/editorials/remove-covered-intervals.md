Intervals are half-open, `[l, r)`, and one covers another when `c <= a` and `b <= d`. Return how many intervals survive after removing every covered one. With at most 1000 intervals, pairwise comparison would pass, but the naive trap is comparing in the original order or sorting only by left endpoint: with equal lefts the longer interval must come first, or the shorter one wrongly counts as a survivor. Sorting by left ascending and, on ties, right descending makes coverage decidable in one sweep.

## Approach

1. Sort the intervals by left endpoint ascending; for equal left endpoints, sort by right endpoint descending.
2. Keep `best`, the largest right endpoint seen so far, initially negative infinity, and a count.
3. Scan the sorted intervals. For each right endpoint `cur`, if `cur > best` the interval is not covered: count it and set `best = cur`. Otherwise it is covered by some earlier interval and is dropped.
4. Return the count.

```text
sort intervals by (left ascending, right descending)
ans = 0
best = -infinity
for (_, cur) in intervals:
    if cur > best:
        ans += 1
        best = cur
return ans
```

After sorting, every earlier interval has a left endpoint no larger than the current one, so an earlier interval can only cover the current one if its right endpoint also reaches at least as far - that is exactly `cur <= best`. When `cur > best`, no earlier interval covers the current one, and no later interval can either: a later interval has a left endpoint at least as large, and if it is equal, the tie-break put larger right endpoints earlier, so the later right endpoint is smaller. Thus the survivors counted are exactly the maximal intervals under containment, and each removed interval is covered by a counted one.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` for the sweep.
- **Space:** `O(1)` extra beyond the sort's own workspace.

## Edge cases

- A single interval: always kept, the sweep counts it because `best` starts at negative infinity.
- Nesting such as `[1,4]` and `[2,3]`: the inner interval is dropped, leaving `1`.
- Equal left endpoints `[1,5]` and `[1,3]`: the tie-break puts `[1,5]` first, and `[1,3]` is dropped because `3 <= 5`.
- Disjoint intervals: each raises `best`, so all are kept.
- Touching but not containing, `[1,3]` and `[3,5]`: neither covers the other, since covering requires `b <= d` with the container starting no later - here the second starts later, so both stay.
- Intervals reaching the maximum coordinate `10^5`: no special handling; only comparisons are used.
- All intervals share one left endpoint: only the one with the largest right endpoint survives.
