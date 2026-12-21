A team is valid when one employee's interval overlaps every other member's; maximize the team size. With `n` up to `10^5`, checking all pairs is `O(n^2)`, and the intuitive "pick the widest interval" is wrong - width does not measure how many intervals an interval reaches.

## The key observation

If employee `h` is the hub, every teammate must overlap `h`, and the set of all intervals overlapping `h` is itself a valid team - `h` interacts with all of them. So the answer is the maximum, over all intervals, of the number of intervals that overlap it.

## Approach

Two closed intervals `(l, r)` and `(L, R)` overlap iff `L <= R` and `r >= l` - sharing at least one point counts. Sort the start times and the end times separately. For an interval `(l, r)`, the intervals overlapping it are exactly those with `start <= r` minus those with `end < l`, both obtainable by binary search. The hub itself is always in its own overlap set (`start = l <= r` and `end = r >= l`), so the count is already the team size.

```text
starts = sorted(startTime)
ends = sorted(endTime)
ans = 0
for (l, r) in zip(startTime, endTime):
    before = bisect_right(ends, l - 1)   # ends strictly below l
    upto = bisect_right(starts, r)       # starts at most r
    ans = max(ans, upto - before)
return ans
```

The subtraction is exact: among intervals with `start <= r`, the only non-overlapping ones are those with `end < l`, lying entirely to the left of `(l, r)`; every remaining candidate satisfies `end >= l` and overlaps. Any valid team is contained in the overlap set of its hub, so maximizing over hubs cannot miss a better team. Example: `[1,2,3]` / `[4,5,6]` - for `(1,4)` the count is 2 (starts at most 4: two; ends below 1: none), while for `(3,6)` it is 3, the maximum; in `[2,5,8]` / `[3,7,9]` every interval overlaps only itself, giving 1.

## Complexity

- **Time:** `O(n log n)` - two sorts plus one binary-search pair per interval.
- **Space:** `O(n)` for the sorted copies.

## Edge cases

- A single interval forms a team of size 1.
- Touching endpoints share a point and overlap: `end == l` counts, `end == l - 1` does not.
- Zero-length intervals (`start == end`) are legal and overlap anything containing that point.
- Identical and nested intervals: the container overlaps all of the inside.
- Times up to `10^9`; `l - 1` can fall below 0, which binary search handles naturally.
