Count pairs of closed intervals that share at least one point. `n <= 100`, so an `O(n^2)` double loop over pairs is accepted, but the reference uses a cleaner `O(n log n)` complement count that generalizes: total pairs minus disjoint pairs. For closed intervals, two intervals are disjoint exactly when one ends strictly before the other starts - and "strictly" is where endpoint-sharing mistakes happen, since touching intervals do intersect.

## Approach

- Start with `ans = n(n-1)/2`, all pairs.
- Sort the starts and the ends separately.
- Sweep the sorted starts with a pointer `i` into the sorted ends: advance `i` while `ends[i] < start`, then subtract `i` (the number of intervals ending before this one starts).
- Return `ans`.

```text
starts = sorted(s for [s, e] in intervals)
ends = sorted(e for [s, e] in intervals)
ans = n*(n-1)/2
i = 0
for start in starts:
    while i < n and ends[i] < start:
        i += 1
    ans -= i
return ans
```

For a fixed interval `I = [s, e]`, an interval `J` is disjoint from it iff `J` ends before `s` or starts after `e`; since `s <= e`, both cannot hold for the same `J`. When the sweep processes `s`, the pointer counts all intervals with `end < s` - exactly the first kind for `I`. Each disjoint pair `{A, B}` is subtracted exactly once: if `A` ends before `B` starts it is counted when `B`'s start is processed, and the reverse inequality cannot also hold. Subtracting from the total leaves exactly the intersecting pairs. Sharing an endpoint is intersection, so the comparison must be `end < start`, never `end <= start`.

## Complexity

- **Time:** `O(n log n)` - two sorts plus a linear sweep.
- **Space:** `O(n)` for the starts and ends arrays.

## Edge cases

- `[[1,2],[2,3],[3,4]]`: answers 2 - neighbors touch at one point, but `[1,2]` and `[3,4]` do not.
- Nested intervals (`[1,5]`, `[2,4]`): they intersect and are never counted as disjoint.
- Point intervals (`[2,2]`): intersect anything containing `2`, including `[1,2]` and `[2,3]`.
- Duplicate intervals: every copy intersects every other, all pairs counted.
- All disjoint: every pair is subtracted, answer 0.
- `n = 2`: one pair, disjoint exactly when `ends[0] < starts[1]` after sorting.
