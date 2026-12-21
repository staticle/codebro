The intervals arrive already sorted and non-overlapping, and one new interval must be inserted so the result stays sorted and merged. The only intervals that can change are the ones the new interval touches - possibly a whole run of them, since merging one can swallow the next. The naive trap is to insert the interval at the first position with a larger start and then try to fix overlaps locally: one insertion can overlap several neighbours, and a single merge step leaves the list invalid. Another trap is forgetting that "overlapping" here means sharing at least one point, so `[1,2]` and `[2,3]` must merge into `[1,3]`.

## Approach

The reference solution sidesteps case analysis entirely: append the new interval, sort by start, and run the standard merge sweep over the whole list.

- Append `newInterval` to `intervals`.
- Sort the list lexicographically, which orders by start and then end.
- Seed the answer with the first interval.
- For every following `[s, e]`, compare `s` with the end of the last merged interval. If `last.end < s` the intervals are disjoint (touching counts as overlap), so append `[s, e]` as a new block. Otherwise extend the last block to `max(last.end, e)`.

Because the input was already sorted, the sort only has to place the new interval, but the reference does not exploit that; the sweep afterwards is linear regardless.

```text
append newInterval to intervals
sort intervals by (start, end)

merged = [intervals[0]]
for [s, e] in intervals[1:]:
    if merged[-1][1] < s:
        merged.append([s, e])
    else:
        merged[-1][1] = max(merged[-1][1], e)
return merged
```

The sweep maintains this invariant after consuming the first `k` sorted intervals: `merged` is exactly their union written as sorted, disjoint intervals, and each block covers every interval merged so far. When the next start is greater than the last end, no later interval can overlap the last block either (starts only grow), so appending is safe. Otherwise the next interval overlaps or touches the block, and taking the maximum end preserves the union. At the end the invariant covers all intervals, including the inserted one, so the result is the required merged list. Sorting first guarantees the "starts only grow" property the argument relies on.

## Complexity

- **Time:** `O(n log n)` for the sort of `n + 1` intervals, plus `O(n)` for the sweep. Since the input is pre-sorted, a three-phase linear scan (copy the left part, merge the middle, copy the right part) would be `O(n)`, but the reference trades that for uniform code.
- **Space:** `O(n)` for the merged output; the sort may use `O(log n)` or `O(n)` auxiliary space depending on the language.

## Edge cases

- Empty `intervals`: after appending, the list has one element, so the sweep's seed is valid.
- New interval before all others: it becomes the seed and everything else is appended or merged after it.
- New interval after all others: it is appended unchanged.
- Bridging two intervals: `[[1,2],[5,6]]` with `[3,4]` merges to `[[1,6]]`.
- Touching endpoints: `[1,2]` and `[2,5]` merge because `2 < 2` is false.
- New interval contained in an existing one: the `max` keeps the larger end.
