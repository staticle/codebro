Each employee has sorted, non-overlapping busy intervals, and we want the intervals of positive length during which nobody is busy. The naive trap is intersecting each employee's free-time list pairwise: free lists start infinite, and the bookkeeping blows up. The cleaner view is complement-based: a moment is common free time exactly when it lies in no busy interval from anyone, so flatten all busy intervals, merge them, and read the gaps between consecutive merged intervals.

## Approach

1. Collect every interval from every employee into one list.
2. Sort by start, then by end.
3. Merge: start with the first interval; for each next one, if the current merged end is strictly less than its start, it begins a new merged interval; otherwise extend the merged end to the maximum of the two.
4. For each consecutive pair of merged intervals, emit `Interval(previous.end, next.start)`.

```text
all = flatten(schedule)
sort all by (start, end)
merged = [all[0]]
for cur in all[1:]:
    last = merged[-1]
    if last.end < cur.start:
        merged.append(cur)
    else:
        last.end = max(last.end, cur.end)
ans = []
for i in 1..len(merged)-1:
    ans.append(Interval(merged[i-1].end, merged[i].start))
return ans
```

The merge maintains the invariant that `merged` is the union of all busy time seen so far, written as maximal disjoint intervals in sorted order: a new interval either starts after the last one ends (a genuinely new busy block) or touches/overlaps it (so it must be absorbed). At the end, any point inside a merged interval is busy for at least one employee, while any point strictly between two consecutive merged intervals is busy for nobody - it is free for all. The gap has positive length because `last.end < cur.start` was required to separate them, so zero-length gaps such as `[5, 5]` never appear. Free time before the first interval and after the last is infinite and is deliberately discarded.

## Complexity

- **Time:** `O(N log N)` where `N` is the total number of intervals, dominated by the sort; flattening, merging and gap extraction are linear.
- **Space:** `O(N)` for the flattened and merged lists.

## Edge cases

- A single employee: one merged interval, no gaps, empty answer.
- Touching busy intervals (`[1,2]` and `[2,3]`): merged, no zero-length free interval.
- Nested or heavily overlapping intervals: merged into one block.
- Multiple employees with staggered schedules: several gaps, as in `[[5,6],[7,9]]` for the second example.
- Gaps at the extremes: excluded because they are unbounded.
- All employees busy over the same range: empty answer.
